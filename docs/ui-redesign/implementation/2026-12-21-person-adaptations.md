# Adaptations on the person page (issue #112) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** a person's page shows the films, TV series and radio plays made from their works, as the work page does for one work.

**Architecture:** the backend gets `GET /api/people/<id>/adaptations`. It returns the `/api/adaptations` items connected to the
person: the same building code, filtered, plus a cheap check that skips building for the many people without adaptations. The
frontend reuses the Sovitukset page's rows: the block building (`groupByAuthor`'s inside) and the block rendering move to
functions both the Sovitukset page and the new person section call.

**Tech Stack:** Flask + SQLAlchemy + pytest (repo `~/src/suomisf`); React 19 + TanStack Query + Vitest + Playwright (this repo).

**Spec:** "Decided" below (owner, 2026-12-21, on issue #112), with [sovitukset.md](../pages/sovitukset.md) for the rows, the
lines and the work page section this copies.

## Decided (owner, 2026-12-21)

**Changed the same day (owner, after the first build):** "Rather make it another tab and list all adaptations under it". The
section after Tuotanto became a Tuotanto tab **Sovitukset** (after Sarjat; its count is the adaptations, each once; only when
there are any) whose panel holds the rows below without a heading of its own. The facts line opens the tab. The adaptations
are asked with the person and the page is drawn when both have answered, so the tab and the fact never appear later and push
the lists down under a click (about 0.2–0.35 s more for a person with adaptations; the call answers in ~17 ms for others). The bullets below are the
first version where they differ.

- **Section "Sovitukset"** on the person page after Tuotanto, in the main column, with the Sovitukset page's rows: a work's cover,
  title, year and genres with its adaptation lines; a book series block (once, "Perustuu teoksiin:" for shared films); a story
  row with "Kokoelmissa:". **One list without author headings**, in the Sovitukset page's order within an author (title, Finnish
  order). Foot: the TMDb credit (short) when a line's details came from TMDb, and "Kaikki sovitukset →" to `/sovitukset`.
- **Facts line** "Sovitukset: N sovitusta ↓" (after Tuotanto) linking to `#sovitukset`; N counts each adaptation once.
- **Which items:** works and stories where the person, or a pen name of theirs (`alias.realname` = the person), has role 1
  (Kirjoittaja); a book series item when any of its works is such a work. Editors (3), translators and Esiintyy (6) don't count.
- **Nothing** (no section, no facts line) when the person has no adaptations. No admin controls here: adaptations are edited on the
  work, series or story page.
- **Backend:** `GET /api/people/<id>/adaptations`, public, the `/api/adaptations` item shape; 404 "Henkilöä ei löydy." for an
  unknown id.

## Global Constraints

- Backend: lines ≤ 79 chars; `ruff check` clean on changed files; one pytest session at a time (each re-clones `suomisf_test`),
  never `-n`, never while the E2E suite runs.
- Backend docs with every API change: apidoc docstring on the route, `API_DOCUMENTATION.md`, `tests/TEST_DOCUMENTATION.md`,
  `tests/API_COVERAGE.md` regenerated (`pdm run test-cov`, then `pdm run python tests/scripts/endpoint_coverage.py`).
- After backend changes: run migrations if any (none here), `kill -HUP` the dev gunicorn and `curl :5000` the new route.
- Frontend: tsc, oxlint, Vitest and the touched E2E specs in Chromium and Firefox pass; identity style (`.sv` variables via
  `sv sv-embed`, as the work page's section).
- Commits on master, small, ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`; nothing pushed without
  the owner's yes. The uncommitted owned-books PDF work in this repo (`src/features/user/new/*`, `tests/user/profile.spec.ts`,
  `tests/admin/user-pages-new.spec.ts`, `tests/README.md`, `docs/ui-redesign/pages/users-admin.md`, the retire-old-pages
  plan) is not staged with these commits: stage by path, and `tests/README.md` by hunk.

## Review Focus

1. **A pen name:** King's page lists the books he wrote as Richard Bachman (alias rows), and a page opened at the pen name's
   own id shows the real person's list (the person API resolves it; the frontend asks with `person.id`). Test: Task 1 `test_pen_name_works_listed`.
2. **A co-authored work** (King & Straub) shows on both authors' pages, and on the person page in the one list even though its
   `author_str` differs from the person's other works. Tests: Task 1 `test_co_author_lists_shared_work`, Task 2
   `blocksOf ignores the author`.
3. **An editor or translator only** (an anthology with a film) gets nothing. Test: Task 1 `test_editor_role_not_listed`.
4. **Most people have no adaptations:** their page makes the call but the backend doesn't build the ~0.5 s listing, and the page
   shows no section or facts line. Tests: Task 1 `test_person_without_tagged_works_skips_listing`, Task 3 E2E "no section".
5. **Books of one series sharing a film** become one series block on the person page too (as on Sovitukset). Test: Task 2
   `blocksOf builds the shared series block`, Task 3 E2E on Herbert's page.

---

### Task 1: Backend `GET /api/people/<id>/adaptations` (repo `~/src/suomisf`)

**Files:**
- Modify: `app/impl_adaptations.py` (`adaptation_listing` at ~821: its body becomes `_listing_items`; new `person_adaptations`)
- Modify: `app/api_adaptations.py` (new route after `/api/adaptations`)
- Create: `tests/api/test_adaptations_person.py`
- Modify: `API_DOCUMENTATION.md`, `tests/TEST_DOCUMENTATION.md`, `tests/API_COVERAGE.md` (regenerated)

**Interfaces:**
- Produces: `GET /api/people/<int:personid>/adaptations` → 200 `[item, …]` (each as in `/api/adaptations`: `owner_kind`
  "work" / "bookseries" / "story"), 404 for an unknown person. In code:
  `_listing_items(session: Any) -> List[Dict[str, Any]]` and `person_adaptations(person_id: int) -> ResponseType`.

- [ ] **Step 1: Write the failing tests** in `tests/api/test_adaptations_person.py`. Reuse from `tests/api/test_adaptations.py`:
  `admin_client`, `restore` (fixtures, imported with `# noqa: F401, F811` as `test_adaptations_owners.py` does), `Readers`,
  `_set_links`, `DUNE_TMDB`. A local `_sql` helper and fixtures that delete every row they insert. People: Herbert 1960
  (work 2949), Itäranta 2109 (work 3272), King 2286 (story 935 "Rita Hayworth ja Shawshankin vankila"), Unsworth 1 (works,
  none tagged, no pen names); series 620 (Dyyni).

```python
def items(client, person):  # [(owner_kind, id)]
    resp = client.get(f'/api/people/{person}/adaptations')
    assert resp.status_code == 200
    return [(i['owner_kind'], i['id']) for i in resp.json]

def test_person_lists_own_tagged_work(admin_client, restore, monkeypatch):
    # Readers() patched; _set_links(admin_client, 2949, [DUNE_TMDB])
    assert ('work', 2949) in items(admin_client, 1960)
    assert ('work', 2949) not in items(admin_client, 2109)
    entry = next(i for i in admin_client.get('/api/people/1960/adaptations').json if i['id'] == 2949)
    assert entry == next(i for i in admin_client.get('/api/adaptations').json
                         if i['owner_kind'] == 'work' and i['id'] == 2949)

def test_pen_name_works_listed(...):      # alias row realname=2109, alias=1960 → ('work', 2949) in items(…, 2109)
def test_co_author_lists_shared_work(...):  # workcontributor (2949, 2109, role 1) → in both 1960's and 2109's lists
def test_editor_role_not_listed(...):     # workcontributor (2949, 2109, role 3) → not in 2109's list
def test_series_item_by_its_works(...):   # series 620 tagged 401 + bookserieslink DUNE_TMDB → ('bookseries', 620) in 1960's
def test_story_by_its_author(...):        # storylink 935 'https://www.themoviedb.org/movie/99999941-test' + storytag 401
                                          #   → ('story', 935) in items(…, 2286)
def test_person_without_tagged_works_skips_listing(admin_client, monkeypatch):
    # monkeypatch impl._listing_items to raise AssertionError → items(admin_client, 1) == []
def test_unknown_person_404(admin_client):  # /api/people/99999999/adaptations → 404
```

- [ ] **Step 2: Run them to see them fail**

Run: `pdm run pytest tests/api/test_adaptations_person.py -q`
Expected: every test fails with 404 from the missing route (the unknown-person one passes for the wrong reason, as the route is missing: it must still pass after Step 3).

- [ ] **Step 3: Implement.** `adaptation_listing()` keeps its contract and error handling and returns `_listing_items(session)`.
  `person_adaptations(person_id)`: 404 when no `Person` has the id; `ids` = the id plus `Alias.alias` where
  `Alias.realname == person_id`; `work_ids` from `WorkContributor` and `story_ids` from `StoryContributor` with those
  `person_id`s and `role_id == 1`. Before building: return `[]` unless one of those works or stories has a tag in
  `ADAPTATION_TAGS`, or a series in the chain of their works' `bookseries_id` (`_chain_ids` with the `parents` map) has one.
  Then keep the `_listing_items` items where: work → `id in work_ids`; story → `id in story_ids`; bookseries → any
  `w['id'] in work_ids for w in item['works']`. Route in `app/api_adaptations.py` with an apidoc docstring like the other
  adaptation routes (`@apiPermission none`, what is included and what isn't).

- [ ] **Step 4: Run the tests**

Run: `pdm run pytest tests/api/test_adaptations_person.py tests/api/test_adaptations.py tests/api/test_adaptations_owners.py -q`
Expected: all pass.

- [ ] **Step 5: Docs, coverage, lint, dev reload.** Add the route to `API_DOCUMENTATION.md` (by the adaptation routes) and the
  new file's tests to `tests/TEST_DOCUMENTATION.md` (names, data, assertions, fixtures). Run `pdm run test-cov` (full suite,
  coverage ≥ the floor), then `pdm run python tests/scripts/endpoint_coverage.py`. `ruff check` the changed files (79 chars).
  `kill -HUP` the dev gunicorn master; `curl -s localhost:5000/api/people/1960/adaptations` returns items,
  `…/people/1/adaptations` returns `[]`.
Expected: suite green apart from failures that predate this task (named), coverage report updated.

- [ ] **Step 6: Commit** (suomisf master): code + tests in one commit, the coverage report and the docs in a second.

### Task 2: Shared block building and rendering (this repo)

**Files:**
- Modify: `src/features/adaptations/utils/adaptation-rows.ts` (`groupByAuthor` at ~162)
- Create: `src/features/adaptations/adaptation-blocks.tsx` (from `sovitukset-page.tsx`: `CoverOrPlaceholder`, `Collections`,
  `genreAbbrs`, the block list inside `Group`)
- Modify: `src/features/adaptations/sovitukset-page.tsx` (uses both)
- Test: `src/features/adaptations/utils/adaptation-rows.test.ts`

**Interfaces:**
- Produces: `blocksOf(items: AdaptationItem[]): Block[]` (one author group's blocks, sorted as now; `groupByAuthor` maps
  its groups through it); `adaptationCovers(items: AdaptationItem[]): GalleryItem[]` (the Sovitukset page's `covers` memo
  body); `type OnCover = (imageSrc: string) => void`; `AdaptationBlocks({ blocks, onCover }: { blocks: Block[]; onCover: OnCover })`
  rendering the `sv-work` / `sv-series` / `sv-story` rows exactly as `Group` does now.

- [ ] **Step 1: Write the failing tests** in `adaptation-rows.test.ts`, `describe('blocksOf')`, on the fixture's Dyyni works
  (2949, 2950, 5332 of series 620):
  - `blocksOf builds the shared series block`: `blocksOf(dyyni)` has one series block (series 620) whose `based` ids are
    the three works, and a work block for 5332 with only its 2000 series line.
  - `blocksOf ignores the author`: the same with 2950's `author_str` changed to `'Herbert, Frank & Anderson, Kevin J.'` gives the
    same blocks (while `groupByAuthor` splits them into two groups).
  - `groupByAuthor is blocksOf per author`: for the whole fixture, `groupByAuthor(works).flatMap(g => g.blocks)` equals the
    concatenation of `blocksOf` over each group's items.

- [ ] **Step 2: Run them to see them fail**

Run: `npx vitest run src/features/adaptations/utils/adaptation-rows.test.ts`
Expected: FAIL, `blocksOf` is not exported.

- [ ] **Step 3: Implement** `blocksOf` (the body of `groupByAuthor`'s per-group callback) and make `groupByAuthor` use it; move
  the rendering pieces to `adaptation-blocks.tsx` with `adaptationCovers`; `Group` becomes the section, its `h2` and
  `<AdaptationBlocks>`.

- [ ] **Step 4: Run the checks**

Run: `npx vitest run src/features/adaptations && npx tsc --noEmit -p . && npx oxlint src`, then
`npx playwright test tests/anon/adaptations.spec.ts tests/admin/adaptation-series.spec.ts tests/admin/adaptation-story.spec.ts --project=chromium`
Expected: all pass (the Sovitukset page renders as before).

- [ ] **Step 5: Commit** (master).

### Task 3: The person page section and facts line (this repo)

**Files:**
- Create: `src/features/adaptations/person-adaptations.tsx`
- Modify: `src/features/person/new/person-page-new.tsx` (facts list ~line 82, after the Tuotanto `section.pn-biblio`)
- Test: `tests/anon/person-adaptations.spec.ts` (new)
- Modify: `docs/ui-redesign/pages/person.md`, `docs/ui-redesign/pages/sovitukset.md` (a short "Person page" section each),
  `tests/README.md` (a row), wiki `SuomiSF‐ohje.md` (the person page paragraph: one sentence)

**Interfaces:**
- Consumes: Task 1's route; Task 2's `blocksOf`, `AdaptationBlocks`, `adaptationCovers`, `OnCover`; `TmdbCredit`;
  `CoverGallery` from `../work/new/cover-gallery` (mounted only when there are covers, as on the Sovitukset page).
- Produces: `usePersonAdaptations(personId: number | undefined): AdaptationItem[]` (query key `["person", personId,
  "adaptations"]`, `[]` while loading, on error and for none) and `PersonAdaptations({ items }: { items: AdaptationItem[] })`
  (null for none; `<section id="sovitukset" aria-labelledby="sovitukset-h">` holding `div.sv.sv-embed`: `h2#sovitukset-h`
  "Sovitukset", the blocks, the `sv-embed-foot` as `OwnerAdaptations` has it).

- [ ] **Step 1: Write the failing E2E tests** (`tests/anon/person-adaptations.spec.ts`, visitor; data: the E2E seed described in
  `tests/anon/adaptations.spec.ts`'s header):
  - Herbert (`/people/1960`): the facts have `Sovitukset` with a link `2 sovitusta ↓` to `#sovitukset`; clicking it scrolls the
    section into view; the section has heading "Sovitukset", a series block "Dyyni" with "Perustuu teoksiin:" and the 1984
    film's line, and the 2000 series line; "Kaikki sovitukset →" goes to `/sovitukset`; a cover button opens the gallery.
  - A person without adaptations (Unsworth, `/people/1`): no `#sovitukset`, no `Sovitukset` fact.
  - Phone (390 px): no sideways scroll on Herbert's page; axe on the section has no violations.

- [ ] **Step 2: Run them to see them fail**

Run: `npx playwright test tests/anon/person-adaptations.spec.ts --project=chromium`
Expected: Herbert's tests fail (no section); the Unsworth test passes already (and must stay passing).

- [ ] **Step 3: Implement** `person-adaptations.tsx` and use it in the person page: the facts line (count = distinct line keys
  over the items, as `adaptationCount`) and the section after `section.pn-biblio`.

- [ ] **Step 4: Run the checks**

Run: `npx tsc --noEmit -p . && npx oxlint src tests && npx vitest run`, then
`npx playwright test tests/anon/person-adaptations.spec.ts tests/anon/person.spec.ts tests/admin/person-new.spec.ts tests/anon/adaptations.spec.ts --project=chromium --project=firefox`
Expected: all pass.

- [ ] **Step 5: Docs and commit.** The doc sections, the README row and the wiki sentence; commit the code and spec, then the
  docs (master); commit the wiki locally (its push waits for the deploy, with the other local wiki commits).
