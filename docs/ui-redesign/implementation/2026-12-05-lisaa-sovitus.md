# Lisää sovitus Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An admin adds a film or series to a work from its Wikidata id: the item's details and its Wikidata, TMDb, IMDb, Elonet and Internet Archive links are added (only the missing ones when the adaptation is already there), the work gets the elokuva / tv-sarja tag if it has neither, and Elonet and IA links join the adaptation lines and leave the work's own link list.

**Architecture:** Backend (`~/src/suomisf`): Elonet and IA become adaptation link sources; the Wikidata reader also returns the item's external ids (stored in a new `adaptation.ext_ids` column, migration 056) and picks one free IA copy; one admin route previews or saves the addition through the same link and read path as a work save. Frontend (`~/src/suomisf-ui`): a dialog behind a "Lisää sovitus" button on both work pages; Elonet and IA links get labels and are hidden from the link list.

**Tech Stack:** Flask, SQLAlchemy, requests, pytest; React, TypeScript, PrimeReact, TanStack Query, Vitest, Playwright.

**Spec:** `docs/ui-redesign/pages/sovitukset.md`, section "Lisää sovitus" (and the rest of that page for the existing rules).

## Global Constraints

- Work on `master` in both repos (an addition to a shipped feature, not a large new one); small commits; `/security-pipeline build` (scanners) before committing.
- Migration 055 is in production: schema changes go in a new **056**.
- Wikidata properties: TMDb movie P4947, TMDb series P4983, IMDb P345, Elonet movie P2346, Internet Archive P724.
- Canonical addresses: Elonet `https://elonet.finna.fi/Record/kavi.elonet_elokuva_<id>`; IA `https://archive.org/details/<id>`.
- Link descriptions for added links: `Wikidata`, `TMDb`, `IMDb`, `Elonet`, `Internet Archive`.
- One IA item at most: licence URL containing `publicdomain` or `creativecommons`, the most downloads; none otherwise.
- Adding never replaces or removes a link; a link already on the work (same canonical address) is not added again.
- A Wikidata item that is not a film or series: nothing is saved; the message starts "ei elokuva eikä sarja".
- Admin only (`jwt_admin_required`); default tests without network (IA and Wikidata answered by stand-ins).

## Review Focus

1. **The same film entered twice, or entered when the work already has its TMDb link only** → no second adaptation: only the missing links are added. Test in Task 3.
2. **A Q-id with spaces, lower case `q114819` or a full Wikidata address** → accepted; anything else → a clear 400. Test in Task 3.
3. **No free IA copy (all without licence) or IA unreachable** → the adaptation is still added, just without an IA link. Test in Task 2.
4. **An Elonet or IA link on a work whose Wikidata item is unread** → its own "ei tietoja" line, never lost. Test in Task 1.
5. **Saving twice quickly / Tallenna after the preview's item changed** → the save recomputes from Wikidata, so it never adds stale links. Test in Task 3 (save without a prior preview).

---

### Task 1: Backend: Elonet and IA links, external ids, line joining

**Files:**
- Modify: `app/adaptation_links.py` (sources `elonet`, `archive`; `canonical_url`)
- Create: `migrations/056_adaptation_ext_ids.sql`; Modify: `app/orm_decl.py` (`Adaptation.ext_ids`), `tests/conftest.py` (`_apply_migration_056`)
- Modify: `app/impl_adaptations.py` (`_store` saves `ext_ids`; `_lines` joins `elonet` / `archive` links)
- Test: `tests/test_adaptation_links.py`, `tests/api/test_adaptations.py`

**Interfaces:**
- Produces: `ParsedLink.source` gains `'elonet'` (`source_id` the Elonet number, from `elonet.finna.fi/Record/kavi.elonet_elokuva_<n>`) and `'archive'` (`source_id` the IA identifier, from `archive.org/details/<id>`); `canonical_url` gives the addresses in Global Constraints.
- Produces: `adaptation.ext_ids JSONB NOT NULL DEFAULT '{}'`, e.g. `{"elonet": "115493", "archive": "lost_world"}`; `AdaptationData.ext_ids: dict[str, str]` (default empty), copied by `_store`.
- Produces: line `links[].source` may be `'elonet'` or `'archive'`; link order in a line: tmdb, wikidata, imdb, elonet, archive.

- [ ] **Step 1: Failing tests:** parse/canonical for `https://elonet.finna.fi/Record/kavi.elonet_elokuva_115493`, `elonet.finna.fi/Record/kavi.elonet_elokuva_115493/` → `{'source': 'elonet', 'source_id': '115493'}`; `https://archive.org/details/lost_world`, `http://www.archive.org/details/lost_world/` → `{'source': 'archive', 'source_id': 'lost_world'}`; ignored: `https://elonet.finna.fi/Record/kavi.elonet_henkilo_1`, `https://archive.org/search?query=x`. API: `test_elonet_and_archive_links_join_the_wikidata_line` (Wikidata row with `ext_ids={'elonet': '115493', 'archive': 'lost_world'}` and the two links → one line with links `wikidata, elonet, archive`); `test_unmatched_elonet_link_is_its_own_line` (key `elonet:115493`, `read` false).
- [ ] **Step 2: Run** `pdm run pytest tests/test_adaptation_links.py tests/api/test_adaptations.py -q` → the new ones FAIL.
- [ ] **Step 3: Implement**; apply 056 to dev `suomisf` and `suomisf_test`.
- [ ] **Step 4: Run** the same → PASS.
- [ ] **Step 5: Commit** "Sovitukset: Elonet and Internet Archive links join adaptation lines".

### Task 2: Backend: Wikidata external ids and the free IA copy

**Files:**
- Modify: `app/adaptation_sources.py`, `scripts/capture_adaptation_fixtures.py` (props `P2346`, `P724`); recapture `tests/fixtures/adaptations/wikidata_*.json`; add `tests/fixtures/adaptations/archive_search_lost_world.json` (a captured `advancedsearch` answer)
- Test: `tests/test_adaptation_sources.py`

**Interfaces:**
- Produces: `read_wikidata(...)` fills `ext_ids` with `elonet` (first P2346) and `archive` (chosen by `choose_archive_item`).
- Produces: `choose_archive_item(ids: list[str], *, timeout: float = 5.0, get=requests.get) -> str | None` — one `https://archive.org/advancedsearch.php` request (`q=identifier:(a OR b …)`, fields `identifier, licenseurl, downloads`, `output=json`); returns the free copy with most downloads; `None` for none free, an empty list, or any request failure (never raises).

- [ ] **Step 1: Failing tests:** `test_wikidata_ext_ids` (Q114819 → `ext_ids['elonet'] == '115493'`); `test_choose_archive_item_picks_most_downloaded_free_copy` (fixture with a free and an unlicensed copy → the free one); `test_choose_archive_item_none_free_or_down` (all unlicensed → None; `get` raising → None).
- [ ] **Step 2: Run** `pdm run pytest tests/test_adaptation_sources.py -q -m "not network"` → FAIL.
- [ ] **Step 3: Implement**; recapture Wikidata fixtures (`--` Wikidata only, no token needed).
- [ ] **Step 4: Run** → PASS; live network test reads Q114819's elonet id.
- [ ] **Step 5: Commit** "Sovitukset: Elonet and Internet Archive ids from Wikidata".

### Task 3: Backend: preview and save "Lisää sovitus"

**Files:**
- Modify: `app/impl_adaptations.py`, `app/api_adaptations.py`
- Test: `tests/api/test_adaptations.py`

**Interfaces:**
- Produces: `POST /api/works/<int:workid>/adaptations/wikidata`, admin only, body `{"qid": str, "save": bool}`:
  - `qid` accepts `Q114819`, `q114819`, ` Q114819 `, `https://www.wikidata.org/wiki/Q114819`; else 400 "Anna Wikidata-tunniste (esim. Q114819).".
  - 200 body: `{"qid", "kind", "title_fi", "orig_title", "year_start", "year_end", "running", "directors", "channels", "existing": bool, "links_to_add": [{"source", "url"}], "tag_to_add": "elokuva" | "tv-sarja" | null, "saved": bool}`.
  - not a film or series: 400 with the reader's message; Wikidata unreachable: 502.
  - `save: true` adds the links (descriptions from Global Constraints) and the tag in one commit, logs the change like `work_kirjasampo_link_add` (`log_changes(..., old_values={'Linkit': links_old_value(...)})`), then calls `read_new_adaptations(work_id)`; it recomputes from Wikidata, never trusting an earlier preview.
- Produces: `wikidata_adaptation(work_id: int, qid_text: str, save: bool, readers: Readers | None = None) -> ResponseType` in `impl_adaptations.py`; readers seam as today plus `'archive'` (`choose_archive_item`).

- [ ] **Step 1: Failing tests** (stand-in readers; rows and links removed afterwards): preview on work 1 (Kivineitsyt, no elokuva / tv-sarja tag) → `links_to_add` has wikidata, tmdb, imdb, elonet, archive; `tag_to_add == 'elokuva'`; `saved` false, nothing written. Save → the work has the five links and tag 401; `GET /api/works/<id>/adaptations` → one line with links in order. `test_existing_by_tmdb_adds_only_missing` (work has `themoviedb.org/movie/841`) → `existing` true, `links_to_add` lacks tmdb. `test_existing_by_imdb` and `by_wikidata` likewise. `test_qid_forms_accepted` / `test_bad_qid_400`. `test_not_a_film_400_and_nothing_saved`. `test_non_admin_forbidden` (401 or 403). `test_save_without_preview_works`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the adaptation tests and the full default suite → PASS (the two known snapshot failures aside).
- [ ] **Step 5: Commit** "Sovitukset: Lisää sovitus from a Wikidata id (preview and save)"; reload the dev backend.

### Task 4: Frontend: Elonet and IA links, and the Lisää sovitus dialog

**Files:**
- Modify: `src/features/adaptations/types.ts` (link sources), `adaptation-line.tsx` (labels `Elonet`, `Internet Archive`), `utils/adaptation-links.ts` (canonical Elonet and IA)
- Create: `src/features/adaptations/add-adaptation-dialog.tsx` (`AddAdaptationButton({ workId, onAdded })`: button "Lisää sovitus" → dialog: Wikidata field, "Hae" → preview, "Tallenna" → save, errors shown; on save calls `onAdded`)
- Modify: `src/features/work/new/work-page-new.tsx` (button in the Sovitukset section heading row for admins; in the admin box when the work has no lines), `src/features/work/routes/work-page.tsx` (SpeedDial item "Lisää sovitus", icon `fa-solid fa-film`); both invalidate `["work", workId]` on save
- Test: `utils/adaptation-links.test.ts`, `tests/admin/adaptation-add.spec.ts` (the API answered with `page.route`, so no network)

- [ ] **Step 1: Failing tests:** Vitest canonical for the two new address forms and that a line's Elonet/IA links hide them from the list; Playwright: new page 5332 → "Lisää sovitus" → type `q114819` → Hae → preview shows "Dyyni (Dune)", "elokuva", "1984", "David Lynch" and the link names → Tallenna sends `save: true` → the dialog closes and the section refetches (request seen); an error answer (400) shows its message in the dialog; old page: SpeedDial "Lisää sovitus" opens the same dialog.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** Vitest, tsc, oxlint, the new spec and `tests/anon/adaptations.spec.ts`, `tests/admin/work-new.spec.ts` in Chromium and Firefox → PASS.
- [ ] **Step 5: Commit** "Sovitukset: Lisää sovitus dialog; Elonet and Internet Archive links"; spec status line and `tests/README.md`.
