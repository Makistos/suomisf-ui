# Sovitukset: short stories and book series — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Book series get tags; book series and short stories get adaptations (films and series) by the same rule as works (tagged *elokuva* / *tv-sarja* + an adaptation link); a series' adaptations show on every work of the series and its sub-series, a story's on every collection containing it; the Sovitukset page shows series blocks and story rows.

**Architecture:** Approach A (owner): links stay the truth. Backend (`~/src/suomisf`): an *owner* is `(kind, id)` with kind `work` | `bookseries` | `story`; links and tags come from `worklink` / `bookserieslink` / `storylink` (new) and `worktag` / `bookseriestag` (new) / `storytag`. The existing line building runs on any owner's links; a work's lines are built in **one pass** over its own links, its series chain's and its stories', each link remembering its owner, so joining (same item, IMDb / TMDb id) works across owners and a line gets `via`. Frontend (`~/src/suomisf-ui`): the dialogs take an owner instead of a work id; work pages show `via`; series and story pages get the Sovitukset section; the Sovitukset page renders series and story owners.

**Tech Stack:** Flask, SQLAlchemy, pytest; React, TypeScript, PrimeReact, TanStack Query, Vitest, Playwright.

**Spec:** `docs/ui-redesign/pages/sovitukset.md`, section "Short stories and book series" (and the rest of the page, which it extends).

## Global Constraints

- Work on `master` in both repos (additions to a shipped feature); small commits; owner types `/security-pipeline build .` before each commit batch; no push without the owner's yes.
- Three parts, each deployable alone, in order: **Part 1** Tasks 1–2, **Part 2** Tasks 3–7, **Part 3** Tasks 8–11. Rollout per part: migration → backend → frontend.
- Migrations: **059** `bookseriestag`, **060** `storylink`. Apply to the local `suomisf` DB before restarting the dev backend (memory: migrate before start); add `_apply_migration_059/060` to `tests/conftest.py` as 055–058 are.
- Backend line width ≤ 79 in new code (repo CLAUDE.md); API docs and `tests/TEST_DOCUMENTATION.md` updated with every route; `API_COVERAGE.md` regenerated, not hand-edited.
- Adaptation tags stay `ADAPTATION_TAGS = {401: 'elokuva', 424: 'tv-sarja'}` for all three owner kinds.
- A Wikipedia link is an adaptation link only when its stored row exists (unchanged rule), on every owner kind; a series' own Wikipedia article stays an ordinary link.
- Copy (Finnish, exact): "Kirjasarjan sovitus:", "Novellista:", "Kokoelmissa:", "Perustuu teoksiin:", "novelli", "kirjasarja", "Kirjasarjat" (tag page list), "Muokkaa kirjasarjan sivulla", "Muokkaa novellin sivulla", chips "Kaikki" / "Kirjat" / "Novellit", tag delete refusal "Asiasanaa käytetään kirjasarjojen kanssa.".
- Precedence for `via` on a joined line: nearest series first (own series, then parents), else story, else none (own).
- Admin only for every write and edit route (`jwt_admin_required`); default tests without network (stubbed readers).
- Both work pages, both series pages and both story pages (old and identity trial) get the feature, as on the work page; identity pages follow memory `suomisf-identity-dial-color` / `suomisf-admin-tools-on-top`.
- E2E opens every new control (memory `test-every-control`); chromium + firefox; axe on the dialogs.
- Never run anything against the production database.

## Review Focus

1. **A `bookseries.parent_id` cycle or a deep chain** (bad data) → the series chain stops at the first repeat; no hang, no recursion error. Test in Task 4.
2. **A work and its series link the same film through different links** (TMDb on the work, Wikipedia on the series; *Siilo* / Silo) → one line, `via` the series, both links on it; on the Sovitukset page not repeated on the work row. Tests in Tasks 4 and 6.
3. **Removing a partly inherited line from a work** → only the work's own links of that line are removed; the series' links, other works and the shared overrides are untouched; a save that tries to change an inherited link is refused (400). Test in Task 5.
4. **A story in several collections, and a collection with several adapted stories** → every collection shows each story's lines with its own "Novellista:"; removing the story's tag takes them off every collection at once (derived, no cache). Test in Task 9.
5. **An untagged series or story with adaptation-looking links** (the 30 series Wikipedia articles, a TMDb link before tagging) → no lines anywhere, no outside request on save, links stay in the ordinary link list. Tests in Tasks 3 and 8.

---

## Part 1: book series tags

### Task 1: Backend: `bookseriestag`, saving, tag page, counts, merge, delete

**Files:**
- Create: `migrations/059_bookseriestag.sql`, `tests/api/test_bookseries_tags.py`
- Modify: `app/orm_decl.py` (`BookseriesTag`, `Bookseries.tags`), `app/model.py` (bookseries schema: `tags`), `app/impl_bookseries.py` (`bookseries_create`, `bookseries_update`: tags), `app/api_bookseries.py`, `app/impl_tags.py` (`tag_info`, count query ~155, `tag_delete` ~450, `tag_merge` ~589, the used-tags union ~754), `tests/conftest.py`, API docs, `tests/TEST_DOCUMENTATION.md`

**Interfaces:**
- Produces: table `suomisf.bookseriestag (bookseries_id int FK, tag_id int FK, PK both)` with the app user's grants as `storytag`; ORM `BookseriesTag`, `Bookseries.tags` (`relationship('Tag', secondary='suomisf.bookseriestag')`); `GET /api/bookseries/:id` gains `tags: [{id, name, type}]`; `POST/PUT /api/bookseries` accept `tags` like the story save (`[{id}|{name}]`, new names created as the work save does); `GET /api/tags/:id` gains `bookseries: [{id, name}]`; tag list rows gain `seriescount`.
- Produces: route `PUT|DELETE /api/bookseries/<id>/tags/<tagid>` (admin) mirroring `/api/story/<id>/tags/<tagid>`, logged with `log_tag_change`.

- [x] **Step 1: Write failing tests** in `tests/api/test_bookseries_tags.py`: `test_save_series_tags_and_read_back` (PUT with two tags → GET lists both); `test_series_tag_change_logged` (history row for the series); `test_tag_info_lists_series` (`bookseries` contains the series); `test_tag_count_includes_series` (`seriescount == 1`); `test_merge_moves_series_tags` (merge A→B: series has B once, no duplicate when it had both); `test_delete_refused_when_series_use_tag` (400, "Asiasanaa käytetään kirjasarjojen kanssa."); `test_put_delete_series_tag_route`.
- [x] **Step 2: Run** `pdm run pytest tests/api/test_bookseries_tags.py -p no:cacheprovider` → FAIL (no table).
- [x] **Step 3: Implement** migration, ORM, schema, save, route, tag functions. Reuse `tags_have_changed` and the story save's tag block (`impl_shorts.py` ~520) as the pattern.
- [x] **Step 4: Run** the file, then `pdm run pytest tests/api/test_tags.py tests/api/test_bookseriespage.py tests/api/test_tagindex.py -p no:cacheprovider` → PASS. Apply 059 to local `suomisf`, `kill -HUP $(cat /tmp/gunicorn.pid)`, `curl -s localhost:5000/api/bookseries/364 | grep -o '"tags"'`.
- [x] **Step 5: Commit** (`Bookseries tags: table, save, tag page, merge, delete`).

### Task 2: Frontend: series tag field and display, tag page list

**Files:**
- Modify: `src/features/bookseries/components/bookseries-form.tsx`, `src/features/bookseries/routes/bookseries-page.tsx`, `src/features/bookseries/new/bookseries-page-new.tsx`, `src/features/tag/routes/sftag.tsx`, `src/features/tag/new/tag-page-new.tsx`, the bookseries and tag types
- Test: `tests/admin/bookseries-tags.spec.ts`

**Interfaces:**
- Consumes: Task 1 fields `tags`, `bookseries`, `seriescount`.

- [x] **Step 1: Write failing E2E** `tests/admin/bookseries-tags.spec.ts`: open the series form, add a tag with `FormTagAutoComplete` (as work form ~245: `filter/tags/`, `addNewTag`), save; the series page (old and new) shows it; the tag page (old and new) lists the series under "Kirjasarjat" with a link to `/bookseries/:id`; remove it again. Open the autocomplete's dropdown (every control).
- [x] **Step 2: Run** `npx playwright test tests/admin/bookseries-tags.spec.ts --project=chromium` → FAIL.
- [x] **Step 3: Implement** the field (section "Asiasanat", same component and props as the work form), tag chips on both series pages as on the matching work page, the "Kirjasarjat" list on both tag pages (after works and stories, sorted by name; hidden when empty), `seriescount` in the tag list counts where works/stories counts show.
- [x] **Step 4: Run** `npm run lint && npx tsc --noEmit && npm test` and the spec in both browsers → PASS.
- [x] **Step 5: Commit** (`Bookseries tags in the form, series and tag pages`).

## Part 2: book series adaptations

### Task 3: Backend: owners, reading on series save

**Files:**
- Modify: `app/impl_adaptations.py`, `app/impl_bookseries.py` / `app/api_bookseries.py` (call after commit), `scripts/adaptations_refresh.py` (via `unread_links`), `tests/api/test_adaptations.py`
- Test: `tests/api/test_adaptations_owners.py`

**Interfaces:**
- Produces: `OwnerKind = Literal['work', 'bookseries', 'story']`; `owner_object(session, kind: OwnerKind, owner_id: int) -> Any | None`; `_is_tagged(obj)` unchanged (works on any object with `.tags`); `_parsed_links(obj)` unchanged (any object with `.links`); `read_new_adaptations(owner_id: int, *, kind: OwnerKind = 'work', readers=None) -> None` (existing work callers unchanged); `unread_links(session)` also walks tagged series (and stories once Task 8 adds them: write it over a list of owner classes).

- [x] **Step 1: Write failing tests**: `test_series_save_reads_new_links_when_tagged` (stub readers called once for the series' TMDb link); `test_untagged_series_reads_nothing` (series with a TMDb link and its Wikipedia article, no tag → readers not called; Review Focus 5); `test_series_save_survives_reader_error` (save 200, row has `error`); `test_job_reads_unread_series_links`.
- [x] **Step 2: Run** `pdm run pytest tests/api/test_adaptations_owners.py -p no:cacheprovider` → FAIL.
- [x] **Step 3: Implement**; call `read_new_adaptations(id, kind='bookseries')` after the series save and the series tag route commit, as `api_works.py` ~193/522 does for works.
- [x] **Step 4: Run** the new file and `tests/api/test_adaptations.py tests/test_adaptations_refresh.py` → PASS (existing tests unchanged).
- [x] **Step 5: Commit** (`Adaptations: owner kinds, read on series save`).

### Task 4: Backend: inheritance into works (one-pass joining, `via`)

**Files:**
- Modify: `app/impl_adaptations.py` (`_lines`, `_add_link`, `work_adaptation_lines`, `work_adaptations`)
- Test: `tests/api/test_adaptations_owners.py`

**Interfaces:**
- Consumes: Task 3 owners.
- Produces: `OwnedLink = Tuple[ParsedLink, str, Owner]` with `Owner = Dict` `{kind, id, name}` (`name` = series name or story title; work owner's name unused); `_lines(links: List[OwnedLink], rows) -> List[Dict]` (each link entry keeps its owner in private `_owners`; public lines gain `via: {kind, id, name} | None`); `series_chain(session, work) -> List[Bookseries]` (own series, then parents, stops on a repeat); `owner_lines(session, kind, obj, rows=None, private=False, inherited=True)` — own links (if the owner is tagged) + for a work the series chain's links (each series only if tagged) [+ stories in Task 9]; `work_adaptation_lines` becomes a thin wrapper. **A work needs no tag of its own for inherited lines.** `GET /api/works/:id/adaptations` shape unchanged except `via`.
- `via` rule: the nearest series among the line's link owners, else a story, else `None`.

- [x] **Step 1: Write failing tests**: `test_untagged_work_shows_series_adaptation` (via = series 364 name); `test_subseries_work_inherits_parent_series`; `test_same_film_own_and_series_one_line` (work TMDb `tv/125988`, series Wikipedia row of the same item with `tmdb_id` set → one line, two links, via series; Review Focus 2); `test_parent_cycle_terminates` (a→b→a, returns, Review Focus 1); `test_untagged_series_gives_nothing`; `test_existing_work_lines_unchanged` (a work with no series: identical output to before apart from `via: None`).
- [x] **Step 2: Run** → FAIL.
- [x] **Step 3: Implement.** Thread the owner through `_add_link`; `_srcs` stays as is for overrides.
- [x] **Step 4: Run** the adaptation test files → PASS; full `pdm run pytest tests -m 'not network' -p no:cacheprovider` (2 known snapshot failures only).
- [x] **Step 5: Commit** (`Adaptations: series lines inherited by works`).

### Task 5: Backend: series adaptation routes, work edit with inherited links

**Files:**
- Modify: `app/impl_adaptations.py` (`wikidata_adaptation`, `_edit_lines`, `work_adaptations_edit`, `save_work_adaptation`, `remove_work_adaptation`), `app/api_adaptations.py`, API docs, `tests/TEST_DOCUMENTATION.md`
- Test: `tests/api/test_adaptations_owners.py`

**Interfaces:**
- Consumes: Tasks 3–4.
- Produces (generalise each impl function to `(kind: OwnerKind, owner_id, …)`; the work routes call with `'work'`): routes `GET /api/bookseries/<id>/adaptations`, `GET …/adaptations/edit`, `PUT …/adaptations`, `POST …/adaptations/remove`, `POST …/adaptations/wikidata` — same bodies and answers as the work routes; links saved as `BookseriesLink`, logged in the series' history; Lisää sovitus adds the tag to the series; remove offers the series tag.
- Edit data: each link of a line gains `inherited: bool` and the line `via`; `work_count` counts every work showing the adaptation (own links, series inheritance; stories in Task 9).
- Save on a work: the body's `links` replace only the work's **own** links of that line; an inherited link in the body is ignored if unchanged, a body that drops or changes an inherited link → 400 "Kirjasarjan linkkejä muokataan kirjasarjan sivulla." (story: "Novellin linkkejä muokataan novellin sivulla."). Overrides on a line whose target row is reached only through inheritance → 400 with the same message. Remove on a work: removes own links only; a line with no own links → 409.

- [x] **Step 1: Write failing tests**: series route set (add from Wikidata stub, edit, remove, remove tag); `test_work_edit_marks_inherited_links`; `test_work_remove_keeps_series_links` (Review Focus 3: series links, other work, overrides untouched); `test_work_save_refuses_inherited_link_change` (400); `test_work_count_includes_inheriting_works`; 409 for a stale series line.
- [x] **Step 2: Run** → FAIL.
- [x] **Step 3: Implement.**
- [x] **Step 4: Run** adaptation files + full suite → PASS.
- [x] **Step 5: Commit** (`Adaptations: series routes, inherited links in the work editor`).

### Task 6: Backend: listing with series owners

**Files:**
- Modify: `app/impl_adaptations.py` (`adaptation_listing`), API docs
- Test: `tests/api/test_adaptations_owners.py`, `tests/api/test_adaptations.py`

**Interfaces:**
- Produces: `GET /api/adaptations` items gain `owner_kind: 'work' | 'bookseries'` (works keep every current field). A series item: `{owner_kind, id, name, genres (union of its works'), authors: [author_str…] (its works', first = sort author), years: [pubyear…], works: [{id, title, pubyear}] (series and sub-series, series order), lines}`.
- **No repeats is done here** (plan call, simpler than the spec's frontend pass; same result): each item lists only lines whose `via` is `None` (its own); so a work's line joined with its series' moves to the series item, a sub-series line joined with its parent's moves to the parent, and an item with no own lines is left out.

- [x] **Step 1: Write failing tests**: `test_listing_series_item` (fields above); `test_listing_work_row_drops_series_film` (Siilo case: work item absent or without the Silo line; Review Focus 2); `test_listing_subseries_dupe_shown_in_parent_only`; `test_listing_query_count_fixed` (as the existing listing test, queries don't grow with owners).
- [x] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [x] **Step 5: Commit** (`Adaptations listing: book series items`).

### Task 7: Frontend: owners in the dialogs, series pages, `via`, Sovitukset series blocks

**Files:**
- Modify: `src/features/adaptations/types.ts`, `work-adaptations.tsx`, `adaptation-line.tsx`, `add-adaptation-dialog.tsx`, `edit-adaptations-dialog.tsx`, `utils/adaptation-rows.ts` (+ test), `sovitukset-page.tsx`, `src/features/work/new/work-page-new.tsx`, `src/features/work/routes/work-page.tsx`, `src/features/bookseries/new/bookseries-page-new.tsx`, `src/features/bookseries/routes/bookseries-page.tsx`
- Test: `tests/admin/adaptation-series.spec.ts`; existing `adaptation-add.spec.ts`, `adaptation-edit.spec.ts` still pass

**Interfaces:**
- Consumes: Tasks 4–6 API.
- Produces: `type AdaptationOwner = { kind: 'work' | 'bookseries' | 'story'; id: number | string }`; `ownerPath(o: AdaptationOwner): string` (`works/…`, `bookseries/…`, `shorts/…`); `AdaptationLine.via?: { kind: 'bookseries' | 'story'; id: number; name: string } | null`; link entries `inherited?: boolean`; `useOwnerAdaptations(owner)` (query key `[<page key>, id, "adaptations"]`, the page's own key so its invalidation refreshes it); `AddAdaptationDialog`, `AddAdaptationButton`, `EditAdaptationsDialog`, `EditAdaptationsButton` take `owner: AdaptationOwner` instead of `workId`; `WorkAdaptations` renamed `OwnerAdaptations` (export the old name as an alias until the work pages switch in this task). Listing item union `AdaptationItem = AdaptationWork & {owner_kind:'work'} | AdaptationSeries`.

- [x] **Step 1: Vitest first** in `adaptation-rows.test.ts`: a series item becomes a series block with "Perustuu teoksiin:" listing every work (sub-series included) linked with year; author filter matches any of the series' authors, genre any of its genres, work year any of its years; the block sorts under its first author; the existing two-works-share block still forms. Run `npm test` → FAIL.
- [x] **Step 2: Implement** the rows and types → Vitest PASS.
- [x] **Step 3: Failing E2E** `tests/admin/adaptation-series.spec.ts` (seed: series with tag + TMDb row, two works, one in a sub-series, one also linking the film itself): series page (old + new) shows the section; Lisää sovitus on the series page (stubbed Wikidata as the existing spec); each work page shows the line once with "Kirjasarjan sovitus: <series>" linking to `/bookseries/:id`; "N sovitusta ↓" counts it; the work's Muokkaa sovituksia shows the inherited link greyed with "Muokkaa kirjasarjan sivulla" and lets the work's own link be removed; Sovitukset page shows the block once; open every control; axe; phone width.
- [x] **Step 4: Implement** pages and dialogs; remove the alias once both work pages use `OwnerAdaptations`; `withoutAdaptationLinks` applied to the series page's link list.
- [x] **Step 5: Run** `npm run lint && npx tsc --noEmit && npm test`, the three adaptation specs in both browsers → PASS.
- [x] **Step 6: Commit** (`Sovitukset: book series adaptations on series and work pages`).

## Part 3: short story links and adaptations

### Task 8: Backend: `storylink`, story links in the story save, story owner routes

**Files:**
- Create: `migrations/060_storylink.sql`
- Modify: `app/orm_decl.py` (`StoryLink`, `ShortStory.links`), `app/model.py` (story schema `links`), `app/impl_shorts.py` (save: links as `bookseries_update` does them, logged), `app/api_shorts.py` (read after save and after `/api/story/<id>/tags/<tagid>`), `app/api_adaptations.py` (story routes), `tests/conftest.py`, API docs, `tests/TEST_DOCUMENTATION.md`
- Test: `tests/api/test_shorts.py`, `tests/api/test_adaptations_owners.py`

**Interfaces:**
- Produces: table `suomisf.storylink (id serial PK, shortstory_id int FK NOT NULL, link text NOT NULL, description text)`, grants as `worklink`; `GET /api/shorts/:id` gains `links: [{id, link, description}]`; story save accepts `links` (`[{link, description}]`, empty rows dropped); `read_new_adaptations(id, kind='story')`; `unread_links` (Task 3) now also walks tagged stories (test `test_job_reads_unread_story_links`); routes `/api/shorts/<id>/adaptations` (+ `/edit`, PUT, `/remove`, `/wikidata`) as Task 5's.

- [x] **Step 1: Failing tests**: `test_story_links_save_and_read`; `test_story_link_change_logged`; `test_tagged_story_reads_tmdb_link`; `test_untagged_story_reads_nothing` (Review Focus 5); story route set incl. Lisää sovitus adds the tag to the story (935).
- [x] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** + full suite → PASS; apply 060 locally, HUP, curl `/api/shorts/935`.
- [x] **Step 5: Commit** (`Short stories: links, adaptations routes`).

### Task 9: Backend: story lines on collections, story items in the listing

**Files:**
- Modify: `app/impl_adaptations.py` (`owner_lines`, `work_count`, `adaptation_listing`)
- Test: `tests/api/test_adaptations_owners.py`

**Interfaces:**
- Consumes: Tasks 4, 6, 8.
- Produces: a work's lines also include the links of every tagged story in it (`work_shortstory` view), `via: {kind:'story', id, name: story title}`; `work_count` includes collections reached through a story. Listing story item: `{owner_kind:'story', id, title, pubyear, authors: [str], genres (storygenre), collections: [{id, title, pubyear}], lines}`; collection work items drop lines whose `via` is a story (as Task 6).

- [x] **Step 1: Failing tests**: `test_collection_shows_story_adaptation` (work 3658 / story 935 shape with seeded rows; via story); `test_collection_with_two_adapted_stories` (two lines, each its own via); `test_story_in_two_collections`; `test_untag_story_clears_collections` (Review Focus 4); `test_listing_story_item_and_collection_without_dupe`; `test_work_save_refuses_story_link_change` (400 message from Task 5).
- [x] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** + full suite → PASS.
- [x] **Step 5: Commit** (`Adaptations: story lines on collections, story listing items`).

### Task 10: Frontend: story form links, story pages, collections, Sovitukset story rows and chips

**Files:**
- Modify: `src/features/short/components/shorts-form.tsx` (`LinksField`, `linkType` as the series form), `src/features/short/new/short-page-new.tsx`, `src/features/short/routes/short-page.tsx`, `short-admin-tools.tsx`, short types, `src/features/adaptations/*` (story via text, rows, chips), `sovitukset-page.tsx`
- Test: `tests/admin/adaptation-story.spec.ts`; `adaptation-rows.test.ts`

**Interfaces:**
- Consumes: Tasks 7–9.
- Produces: chip state in the URL as `pohja=kirjat|novellit` (absent = Kaikki); story rows under the author: title → `/shorts/:id`, year, "novelli", "Kokoelmissa:" with linked collections and years, then the lines; sorted with the author's works by title.

- [x] **Step 1: Vitest first**: story item → story row with "Kokoelmissa:"; Kirjat chip keeps works and series, Novellit keeps stories, counts as the type chips; story filters use the story's own authors, genres, year. → FAIL, implement, PASS.
- [x] **Step 2: Failing E2E** `adaptation-story.spec.ts`: add a link in the story form and see it on the story page (old + new; adaptation links hidden from the list); Lisää sovitus on story 935 (stub) tags it; collection 3658 page shows the line with "Novellista: Rita Hayworth ja Shawshankin vankila" linking to `/shorts/935`, inherited link greyed "Muokkaa novellin sivulla" in its editor; Sovitukset page: story row, Kirjat / Novellit chips and their URL state; every control; axe; phone.
- [x] **Step 3: Implement.** **Step 4: Run** lint, tsc, Vitest, the four adaptation specs in both browsers → PASS.
- [x] **Step 5: Commit** (`Sovitukset: short story adaptations`).

### Task 11: Docs and verification (after each part, final here)

- [x] Spec status line in `sovitukset.md`; wiki `Ylläpito.md` Sovitukset section: series tags, series and story adaptations, where to edit inherited lines.
- [x] Backend full suite (2 known snapshot failures only), `pdm run test-cov` + `tests/scripts/endpoint_coverage.py`; frontend lint + tsc + Vitest + adaptation and bookseries-tags specs.
- [x] Dev: migrations 059/060 applied, `kill -HUP`, curl `/api/adaptations`, `/api/works/3658/adaptations`, `/api/bookseries/364/adaptations`.
- [x] Rollout note per part for the owner (`docs/adaptations-job.md`): migration → backend → frontend; no data conversion needed.

## Part 1 notes (2026-12-06)

- Done: suomisf `da23bfac`, `0ac2a9cf` (tagindex counts series), `a97f562e` (series summary has `tags`), `a9b7dc4e` (tag input validation, docs); ui `b551940`, `2947c47`, `f0e107d`; wiki `8425967`.
- Deviation: tags are also on `GET /api/bookseries/:id/summary`, so the new series page needs no full-record request.
- Rollout: migration 059 (its GRANT names role `mep`; confirm the production app role) → backend → frontend.

## Part 2 notes (2026-12-06)

- Built and reviewed: suomisf `2ae2f41f..165a0a63`, ui `3481996..e40f28a`, wiki `59c8606`, `3aff974`. Not pushed.
- Deviations (ledger rulings): series items and the series page carry their works' and sub-series' links; a link held by both a work and its series counts as inherited and locks the card; Lisää sovitus says when the film comes through the series.
- Open before deploy: backend enforcement of the via lock on a save (see ledger, item (d)).
- Rollout: no migration; backend then frontend right after; production GRANTs for the job role (docs/adaptations-job.md).

## Part 3 notes (2026-12-07)

- Built: suomisf `87c67fc1..HEAD`, ui `7e51931..HEAD`, wiki `3aff974..HEAD`. Not pushed.
- Deviations (rulings, see the design doc "Left to the builder"): the story page builds its lines like the story's Sovitukset item; series wins over story for a line with both link kinds (and a story whose film a tagged series of its collection links shows only in that series block); an anthology film on two stories shows on both; author headings key on `author_str`; Finnish copy: "N novellia", story remove text, chip group name "Pohja".
- Rollout: migration 060 -> backend -> frontend; no data conversion. Production: GRANT SELECT on suomisf.storylink to tag_similarity before the next job run.

## Calls made in this plan (owner may correct)

- "No repeats" on the Sovitukset page is done by the backend (each listing item carries only its own lines) instead of a frontend pass; the visible result is what the spec says.
- A work's editor refuses changes to inherited links with a 400 naming where to edit them, rather than silently ignoring them.
- Chip URL parameter name `pohja`.
