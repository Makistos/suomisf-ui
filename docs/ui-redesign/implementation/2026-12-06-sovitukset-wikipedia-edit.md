# Sovitukset: Wikipedia links and Muokkaa sovituksia — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Lisää sovitus stores the film's or series' Finnish (else English) Wikipedia article instead of its Wikidata item (Wikidata only when there is no article); Wikipedia links become an adaptation source; existing Wikidata links are converted by a script; admins get a "Muokkaa sovituksia" dialog to add, remove and update a work's adaptations, where update covers the links and hand-typed details that override the sources.

**Architecture:** Backend (`~/src/suomisf`): a `wikipedia` link source that counts only when stored with its film or series row (hand input is resolved to its Wikidata item through the Wikipedia API and read with the existing Wikidata reader); the Wikidata reader also returns the item's fi/en sitelinks; `adaptation.overrides` (migration 058; 057 lets `wikipedia` rows in) holds hand-typed details merged into the lines; three admin routes (edit data, save a line, remove a line); a one-off conversion script. Frontend (`~/src/suomisf-ui`): Wikipedia label and canonical address, the Lisää sovitus dialog takes Wikipedia addresses, a new `EditAdaptationsDialog` on both work pages.

**Tech Stack:** Flask, SQLAlchemy, requests, pytest; React, TypeScript, PrimeReact, TanStack Query, Vitest, Playwright.

**Spec:** `docs/ui-redesign/pages/sovitukset.md`, section "Wikipedia links and Muokkaa sovituksia" (and the rest of the page).

## Global Constraints

- Work on `master` in both repos (additions to a shipped feature); small commits; owner types `/security-pipeline build` before committing.
- Migrations 055 and 056 are in production: **057** (Task 2, done) allows `source = 'wikipedia'` and widens `source_id` to 300; **058** (Task 4) adds the overrides and the never-read sources. Run migrations before restarting the dev backend.
- Recognised Wikipedia hosts: `fi.wikipedia.org`, `en.wikipedia.org` (and `fi.m.`, `en.m.`); path `/wiki/<title>`; source id `<lang>:<title>` with spaces as `_`, percent-decoded; fragment and query ignored.
- Canonical: `https://<lang>.wikipedia.org/wiki/` + title encoded as MediaWiki `wfUrlencode` (keep `A–Z a–z 0–9 - _ . ~ ; @ $ ! * ( ) , / :`). Python `quote(title, safe=";@$!*(),/~:")`; JS `encodeURIComponent` then un-escape the same set. One vector file, copied to both repos' fixtures.
- Wikipedia API: `https://<lang>.wikipedia.org/w/api.php?action=query&prop=pageprops&ppprop=wikibase_item&redirects=1&titles=<t>&format=json`, the existing `USER_AGENT`, 5 s timeout.
- Sitelinks: Wikidata `sitelinks.fiwiki.title`, else `sitelinks.enwiki.title`; link description `Wikipedia`.
- Override keys: `kind`, `title_fi`, `orig_title`, `directors`, `channels`, `year_start`, `year_end`, `running`. A key present = overridden (an empty list or null is a valid override: "no director"). Unknown keys → 400.
- Admin only (`jwt_admin_required`); default tests without network (Wikipedia and Wikidata answered by captured fixtures).
- Never run anything against the production database; the conversion script is run by the owner.

## Review Focus

1. **The book's own Wikipedia article on a tagged work** (very common) → never read, no row, no line, the link stays in the work's link list; a work save with it makes no outside request. Test in Task 2.
2. **Two spellings of one article** (`Dyyni (elokuva, 1984)`, `Dyyni_(elokuva,_1984)`, percent-encoded, `m.` host, `#Juoni`) → one link, one line; backend and frontend canonical addresses identical (shared vectors). Test in Tasks 1 and 6.
3. **A Wikipedia line and a TMDb line of the same film** → one line with both links; overrides on either row still apply after a TMDb link is added later. Tests in Tasks 2 and 4.
4. **Overrides survive the monthly re-read** and the conversion script. Test in Tasks 4 and 5.
5. **Stale dialog** (line removed or links changed by another admin) → 409, nothing saved. Test in Task 4.
6. **Remove the last adaptation** → tag removed only when asked; other works sharing the adaptation unchanged. Test in Task 4.

---

### Task 1: Backend: Wikipedia link source

**Files:** Modify `app/adaptation_links.py`, `app/impl_adaptations.py` (`LINK_DESCRIPTIONS`), `tests/test_adaptation_links.py`; Create `tests/fixtures/adaptations/wikipedia_canonical_vectors.json`.

- [x] Vectors file: input URL → expected `source_id` and canonical (ä/ö, parentheses, comma, colon, apostrophe, `&`, `?`, `%`, space, `m.` host, fragment, query, `sv.wikipedia.org` → null, `/w/index.php?title=` → null).
- [x] Failing tests from the vectors; then `_WIKIPEDIA` parsing (`source: 'wikipedia'`) and `canonical_url`. `ParsedLink` source literal gains `wikipedia`.
- [x] `LINK_DESCRIPTIONS['wikipedia'] = 'Wikipedia'`. Run the adaptation tests; commit.

### Task 2: Backend: reading Wikipedia links, sitelinks, joining

**Files:** Modify `app/adaptation_sources.py`, `app/impl_adaptations.py`, `scripts/capture_adaptation_fixtures.py`; fixtures.

- [x] Capture script keeps `sitelinks.fiwiki` / `enwiki` (title, url) in the Wikidata fixtures and captures Wikipedia pageprops answers: a fi film page, an en-only film, a redirect, a missing page, a fi book page (e.g. the Dune novel). Re-capture; check the diffs are only the added keys.
- [x] `read_wikidata` returns `wikipedia` (`fi:Title` or `en:Title` or None) in `ext_ids['wikipedia']`.
- [x] `resolve_wikipedia(source_id) -> qid`: pageprops, redirects followed. No page or no item → `NotAnAdaptation`; network error → `AdaptationReadError`. Used only by the hand-input paths (Tasks 3, 4), never on a work save or by the job.
- [x] `wikipedia` rows are created only by Lisää sovitus, the edit route and the conversion script: a copy of the item's data, `ext_ids['wikidata'] = qid`. The read-on-save paths and the job (the `('tmdb', 'wikidata')` filters at `impl_adaptations.py` ~100, 135) stay without `wikipedia`; the job's re-read of a stored `wikipedia` row (running series, failed read) goes through the `wikipedia` reader (page lookup, then the item).
- [x] Line building (~243 and `_lines`): look up `wikipedia` rows for the work's Wikipedia links; a link with no row is not an adaptation link (no line, stays in the link list). Order `tmdb, wikipedia, wikidata, imdb, elonet, archive`; a Wikipedia row joins as a Wikidata row does (IMDb or TMDb id); a Wikidata link joins a line whose `_ext['wikidata']` is its QID.
- [x] Admin "missing adaptation link" filter (`app/impl_works.py` `adaptation_link`, ~1732) also accepts a work link that has a `wikipedia` row (else converted works show as missing); test in `tests/api/` with the filter.
- [x] Frontend consequence (Task 6): `withoutAdaptationLinks` already hides only the addresses shown on lines, so a book article stays visible without change.
- [x] Tests: each fixture; a work with a book article link: no row, no line, no request on save (readers stub asserts not called); Wikipedia + TMDb one line; Wikipedia + Wikidata of one item one line. Commit.

### Task 3: Backend: Lisää sovitus stores Wikipedia

**Files:** Modify `app/impl_adaptations.py` (`parse_qid` → `parse_adaptation_input`, `wikidata_adaptation`), `app/api_adaptations.py` (docstring), tests.

- [x] Input accepts a QID, a Wikidata address or a fi/en Wikipedia address (resolved with `resolve_wikipedia`). Bad input: "Anna Wikidata-tunniste tai Wikipedia-osoite (esim. Q114819)."
- [x] `wanted`: the Wikipedia link from sitelinks instead of the Wikidata link; Wikidata only when no fi/en article. `existing` also matches the work's Wikipedia and Wikidata links of the item.
- [x] The item is stored as both the `wikidata` row and, when there is an article, the `wikipedia` row (same data, no second read).
- [x] Tests: fi article stored; en-only stored; neither → Wikidata link; work already has the Wikidata link → only the missing links added (the Wikipedia link is added, the Wikidata link stays; the conversion script tidies it). Commit.

### Task 4: Backend: overrides and the edit routes

**Files:** Create `migrations/058_adaptation_overrides.sql`; Modify `app/orm_decl.py`, `tests/conftest.py` (`_apply_migration_058`), `app/impl_adaptations.py`, `app/api_adaptations.py`, API docs, `TEST_DOCUMENTATION`.

- [x] Migration: `adaptation.overrides JSONB NOT NULL DEFAULT '{}'`; the source check also allows `imdb`, `elonet`, `archive`. Check `log_changes` can log an `Adaptation` (table name, name field); if not, log override changes on the work as `Sovitus: <title>` and note it.
- [x] Lines: after `_fill`, apply overrides of every row joined into the line, the key row's last (wins). A line with any override is shown with details (`read` true for display; new field `overridden: [keys]`). Each line gains `target`: `{source, source_id}` of its key row.
- [x] Rows for never-read sources (`imdb`, `elonet`, `archive`) are created only to hold overrides (`fetched_at` null) and are never picked by the read paths or the job.
- [x] `GET /api/works/:id/adaptations/edit` (admin): the lines plus, per line, `source_data` (the values before overrides), `overrides`, and `work_count` (works whose links reach this adaptation).
- [x] `PUT /api/works/:id/adaptations` (admin), body `{key | null, links: [url], overrides: {…}}`: key null = new line (Lisää linkillä). Every link must parse as an adaptation link (400 naming the first that does not); a Wikipedia link without a row is resolved and its item read now (not a film or series → 400 with the reason; Wikipedia/Wikidata down → 502), creating its `wikipedia` row; the line's links on the work are replaced (adds new, deletes removed, every stored variant of a removed address); overrides saved on the target row (created if needed); history logged; new items read after commit. Key no longer on the work → 409.
- [x] `POST /api/works/:id/adaptations/remove` (admin), body `{key, remove_tag}`: deletes the line's links from the work; `remove_tag` deletes the elokuva / tv-sarja tag only when no line remains; 409 for an unknown key. Rows and overrides stay.
- [x] Tests: override merge and reset; overrides kept after a re-read (`_store`) and after a TMDb link joins; IMDb-only line with overrides shows details; save validation 400; stale 409 for save and remove; tag kept / removed; a second work sharing the adaptation unchanged by remove; history rows. Commit.

### Task 5: Backend: converting existing Wikidata links

**Files:** Create `scripts/convert_wikidata_adaptation_links.py`, `tests/test_convert_wikidata_links.py`; document in `docs/adaptations-job.md`.

- [x] For each work link parsing as `wikidata` whose row is a usable film or series (book items untouched): read its sitelinks (once per QID), pick fi else en; replace the link's address and description (`Wikipedia`), or delete it when the work already has that Wikipedia link; copy the `wikidata` row into a `wikipedia` row (keeps data, no re-read); move any overrides with it; log in the work's history.
- [x] Dry run by default (prints work, old → new); `--apply` writes; idempotent (second run does nothing); no article → left as Wikidata and listed.
- [x] Tests on the test database with stubbed reads: dry run writes nothing; apply converts, deletes duplicates, leaves book items and no-article items, second run is a no-op. Commit.

### Task 6: Frontend: Wikipedia links and Lisää sovitus input

**Files:** Modify `src/features/adaptations/types.ts`, `utils/adaptation-links.ts` (+ test), `adaptation-line.tsx`, `add-adaptation-dialog.tsx`; copy the vectors file to `src/features/adaptations/utils/__fixtures__/`.

- [x] Source union gains `wikipedia`; label "Wikipedia"; `canonicalAdaptationLink` handles Wikipedia; Vitest runs the shared vectors.
- [x] Line text: a line with overrides shows its details (no "IMDb-linkki, ei tietoja").
- [x] Dialog label and placeholder: "Wikidata-tunniste tai Wikipedia-osoite"; preview lists Wikipedia. Lint, tsc, Vitest; commit.

### Task 7: Frontend: Muokkaa sovituksia dialog

**Files:** Create `src/features/adaptations/edit-adaptations-dialog.tsx` (+ CSS in `sovitukset.css`, prefix `sv`), Modify `work-adaptations.tsx`, `src/features/work/new/work-page-new.tsx`, `src/features/work/routes/work-page.tsx`; Create `tests/admin/adaptations-edit.spec.ts`; E2E seed rows.

- [x] Button "Muokkaa sovituksia" beside Lisää sovitus (new page heading row) and a SpeedDial item (old page), admin only, only with lines.
- [x] Tool row on top: "Lisää Wikidatasta / Wikipediasta" (opens `AddAdaptationDialog`), "Lisää linkillä" (empty card).
- [x] One card per line from `GET …/adaptations/edit`: summary + Muokkaa; expanded: links (InputText + remove, "+ Linkki"), Tyyppi Dropdown (`optionLabel`), Suomeksi, Alkuperäinen, Ohjaajat or Kanavat by type (Chips), Vuodet, Käynnissä; "Lähde: …" / "Lähteessä ei tietoa" under each; ↺ per overridden field; shared note with `work_count`; Tallenna / Peruuta; Poista sovitus with ConfirmDialog and the tag checkbox (checked) when last.
- [x] Only changed fields are sent as overrides; a field set back to the source value drops its override. 400/409 messages shown in the card; 409 reloads. Saves invalidate `["work", workId]`.
- [x] Playwright (chromium + firefox): open every control (each dropdown, chips, checkbox, ↺, confirm dialog both ways); add by link; edit links (invalid link message); override a director and reset it; remove a middle line; remove the last line with and without the tag; 409 on a line changed behind the dialog; phone width; axe. Commit.

### Task 8: Docs and verification

- [x] Wiki `Ylläpito.md`: Sovitukset section (Wikipedia links, Muokkaa sovituksia, shared overrides).
- [x] Backend full suite (2 known snapshot failures only), frontend lint + tsc + Vitest, the two E2E specs; dev backend migrated to 058, `kill -HUP`, curl `/api/adaptations`.
- [x] Rollout note for the owner: backend + migrations 057 and 058 first, then `convert_wikidata_adaptation_links.py` dry run, then `--apply`, then the frontend.

## Open points (not blocking)

- A film's Wikipedia link added in the ordinary work form is not recognised until it goes through Lisää sovitus or the edit dialog (owner accepted 2026-12-06).
- Overrides are logged per adaptation or on the work, depending on what `log_changes` supports (Task 4 first step).
