# Sovitukset Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A public `/sovitukset` page and a Sovitukset section on work pages, listing the films and TV series connected to works tagged *elokuva* / *tv-sarja*, with details read from TMDb (or Wikidata) when an admin's save makes a work tagged and linked.

**Architecture:** Backend (`~/src/suomisf`, Flask/SQLAlchemy/PostgreSQL): links are recognised from the existing `WorkLink` rows; each TMDb or Wikidata item read is cached in a new `adaptation` table; reading happens after work saves and in a daily workstation job for running series. Two new read-only routes give the page and the section their data. Frontend (`~/src/suomisf-ui`, React/TS/PrimeReact): pure grouping rules (author → work or series block → lines) plus the page and the section in the identity style.

**Tech Stack:** Python 3, Flask, SQLAlchemy, `requests`, pytest, psql migrations; React, TypeScript, PrimeReact, TanStack Query, Vitest, Playwright.

**Spec:** `docs/ui-redesign/pages/sovitukset.md` (this repo). Read it first: layout sketches, the grouping rules (its numbered points 1–10) and the backend section are the reference; this plan only adds file names, signatures and tests.

## Global Constraints

- Works only: **no short story changes** in this plan.
- Adaptation tags: `ADAPTATION_TAGS = {401: "elokuva", 424: "tv-sarja"}` (tag ids in the database).
- Sources: TMDb main; Wikidata only for an adaptation without a TMDb link, and only film/series items; **IMDb is never fetched**.
- Running series are re-read once they are **over 30 days** old; nothing else is read twice except a failed read.
- A failed or slow read **never fails a save**; HTTP timeout **5 s** per request.
- Secrets: `TMDB_API_KEY` in `.env` only (server and workstation); add the empty line with `printf '\nTMDB_API_KEY=\n' >> .env`, never read the file. Wikidata requests send `User-Agent: SuomiSF-bibliografia/1.0 (https://www.sf-bibliografia.fi)` (no person's name or address).
- Title format as works: Finnish title, original in brackets when both exist and differ: `Dyyni: Osa kaksi (Dune: Part Two)`.
- Icons: film `pi pi-video`; TV our own SVG (screen with antennas, 24×24 viewBox, `stroke-width 2`).
- TMDb credit text (Finnish, exact): "Elokuvien ja sarjojen tiedot: The Movie Database (TMDb). Tämä palvelu käyttää TMDb:n rajapintaa, mutta TMDb ei ole hyväksynyt tai sertifioinut sitä." with TMDb's own logo, smaller than the site's name.
- Identity style rules (`docs/ui-redesign/README.md`): identity fonts and tokens, root link rule `.sv a:where(:not(.p-speeddial-action))`; page CSS prefix `sv`.
- Default test suites: no network, no real key; one live TMDb/Wikidata test behind `@pytest.mark.network`.
- Backend commits in `~/src/suomisf`, frontend in `~/src/suomisf-ui`, on `master`, small and focused; `/security-pipeline build` before commits (the owner runs it or approves running the scanners).
- After backend changes: `kill -HUP` the dev gunicorn and `curl :5000` before calling a backend task done (E2E uses its own :5001).

## Review Focus

1. **TMDb down or slow while an admin saves** → the work saves, the row gets `error`, the line shows "Tietoja ei ole vielä haettu", the daily job reads it later. Test in Task 3.
2. **Link address variants** (`https://www.themoviedb.org/movie/438631-dune?language=fi`, trailing `/`, `m.imdb.com/title/tt0087182/?ref_=nv`, `imdb.com/fi/title/…`, `wikidata.org/entity/Q…`) → all recognised. Tests in Task 1.
3. **The same TMDb item linked twice on one work, or by works in different series** (a novelization and a book) → one line per work; a series block only when ≥2 works of the **same** book series share it. Tests in Task 5.
4. **TMDb item gone (404) or a Wikidata item that is the book** → stored with `error`, never shown as an adaptation (404 shows "Tietoja ei ole vielä haettu"; the book item shows nothing). Tests in Task 2 and Task 5.
5. **Tag or link removed** → the work leaves the page on the next request (nothing to clean up). Test in Task 3.

---

### Task 1: Backend: adaptation table and link recognition

**Files:**
- Create: `migrations/055_adaptation.sql`
- Modify: `app/orm_decl.py` (new `Adaptation` model, next to `WorkLink`)
- Modify: `tests/conftest.py` (`MIGRATION_055_SQL`, `_apply_migration_055()`, called last in `apply_test_migrations()`, as `_apply_migration_054`)
- Create: `app/adaptation_links.py`
- Test: `tests/test_adaptation_links.py`

**Interfaces:**
- Produces: table `suomisf.adaptation` and model `Adaptation` with columns `id`, `source` (`'tmdb'|'wikidata'`), `source_id` (TEXT), `kind` (`'film'|'tv'`, null until read), `orig_title`, `title_fi`, `year_start`, `year_end` (INT), `running` (BOOL default false), `directors` (TEXT[] default `{}`), `channels` (TEXT[] default `{}`), `imdb_id`, `fetched_at` (TIMESTAMP), `error` (TEXT), UNIQUE(`source`,`source_id`); header comment and GRANT lines as in `054_feedback.sql`.
- Produces: `ParsedLink = TypedDict('ParsedLink', {'source': Literal['tmdb','wikidata','imdb'], 'source_id': str})` and `parse_adaptation_link(url: str) -> ParsedLink | None` in `app/adaptation_links.py`. `source_id` forms: `movie/603`, `tv/1399`, `Q123`, `tt0087182`.

- [ ] **Step 1: Write the failing tests** in `tests/test_adaptation_links.py`:

```python
import pytest
from app.adaptation_links import parse_adaptation_link

@pytest.mark.parametrize('url, expected', [
    ('https://www.themoviedb.org/movie/438631-dune', {'source': 'tmdb', 'source_id': 'movie/438631'}),
    ('https://www.themoviedb.org/movie/438631-dune?language=fi', {'source': 'tmdb', 'source_id': 'movie/438631'}),
    ('themoviedb.org/tv/1399/', {'source': 'tmdb', 'source_id': 'tv/1399'}),
    ('https://www.wikidata.org/wiki/Q63985561', {'source': 'wikidata', 'source_id': 'Q63985561'}),
    ('http://www.wikidata.org/entity/Q63985561', {'source': 'wikidata', 'source_id': 'Q63985561'}),
    ('https://www.imdb.com/title/tt0087182/', {'source': 'imdb', 'source_id': 'tt0087182'}),
    ('https://m.imdb.com/title/tt0087182/?ref_=nv_sr', {'source': 'imdb', 'source_id': 'tt0087182'}),
    ('https://www.imdb.com/fi/title/tt0087182', {'source': 'imdb', 'source_id': 'tt0087182'}),
])
def test_recognised(url, expected):
    assert parse_adaptation_link(url) == expected

@pytest.mark.parametrize('url', [
    'https://fi.wikipedia.org/wiki/Dyyni', 'https://www.imdb.com/name/nm0000186/',
    'https://www.themoviedb.org/person/137427', 'https://www.kirjasampo.fi/fi/kulsa/x', '', 'not a url',
])
def test_ignored(url):
    assert parse_adaptation_link(url) is None
```

- [ ] **Step 2: Run** `pdm run pytest tests/test_adaptation_links.py -q` → FAIL (module not found).
- [ ] **Step 3: Implement** `parse_adaptation_link` with `urllib.parse` (add `https://` when the scheme is missing; host ends with `themoviedb.org`, `wikidata.org` or `imdb.com`; ids from the path only).
- [ ] **Step 4: Write** `055_adaptation.sql`, the `Adaptation` model and `_apply_migration_055`; apply to the dev database with `psql -d suomisf -f migrations/055_adaptation.sql` (dev only, never production).
- [ ] **Step 5: Run** `pdm run pytest tests/test_adaptation_links.py -q` → PASS; `pdm run pytest tests/api/test_feedback.py -q` → PASS (the test DB setup still works with 055).
- [ ] **Step 6: Commit** `git add migrations/055_adaptation.sql app/orm_decl.py app/adaptation_links.py tests/conftest.py tests/test_adaptation_links.py && git commit -m "Sovitukset: adaptation table and link recognition"`

### Task 2: Backend: TMDb and Wikidata readers

**Files:**
- Create: `app/adaptation_sources.py`
- Create: `scripts/capture_adaptation_fixtures.py` (one-off: saves raw responses; reads the key from the environment)
- Create: `tests/fixtures/adaptations/` with captured JSON: `tmdb_movie_841.json` (Dune 1984), `tmdb_movie_693134.json` (Dune: Part Two 2024), `tmdb_tv_1399.json` (Game of Thrones, ended), `tmdb_tv_94997.json` (House of the Dragon, running), `tmdb_tv_<id>.json` for *Frank Herbert's Dune* (miniseries), `wikidata_Q193695.json` (Dune 1984 film), `wikidata_Q190192.json` (the Dune **novel**: must be rejected)
- Test: `tests/test_adaptation_sources.py`

**Precondition:** the owner has put a TMDb key in `.env` (`TMDB_API_KEY`). Capture with `pdm run python scripts/capture_adaptation_fixtures.py`; check every fixture's ids and titles by hand before committing (the Q-ids above are from memory: confirm on wikidata.org).

**Interfaces:**
- Produces in `app/adaptation_sources.py`:
  - `@dataclass AdaptationData: kind: Literal['film','tv']; orig_title: str; title_fi: str | None; year_start: int | None; year_end: int | None; running: bool; directors: list[str]; channels: list[str]; imdb_id: str | None`
  - `class AdaptationReadError(Exception)` (network, HTTP ≥ 400, bad JSON; message stored in `adaptation.error`)
  - `class NotAnAdaptation(AdaptationReadError)` (Wikidata item is not a film or series); its message starts with `"ei elokuva eikä sarja"`, which is what Task 4 recognises in `adaptation.error`
  - `read_tmdb(source_id: str, *, api_key: str, timeout: float = 5.0, get=requests.get) -> AdaptationData`
  - `read_wikidata(qid: str, *, timeout: float = 5.0, get=requests.get) -> AdaptationData`
  - `wikidata_fi_label(qid: str, *, timeout: float = 5.0, get=requests.get) -> str | None`
  - The `get` parameter lets tests pass a fake that returns the fixture; field rules exactly as the spec's "Reading TMDb", "Reading Wikidata" and "Finnish title" bullets.

- [ ] **Step 1: Capture the fixtures** (precondition above) and commit nothing yet.
- [ ] **Step 2: Write the failing tests** in `tests/test_adaptation_sources.py` with a `fake_get(fixture_name, status=200)` helper:
  - `test_tmdb_film`: `read_tmdb('movie/841', …)` → `kind == 'film'`, `orig_title == 'Dune'`, `year_start == 1984`, `year_end is None`, `running is False`, `directors == ['David Lynch']`, `imdb_id == 'tt0087182'`, `title_fi == 'Dyyni'`.
  - `test_tmdb_film_finnish_title_from_translation`: `movie/693134` → `title_fi == 'Dyyni: Osa kaksi'`, `orig_title == 'Dune: Part Two'`.
  - `test_tmdb_ended_series`: `tv/1399` → `kind == 'tv'`, `year_start == 2011`, `year_end == 2019`, `running is False`, `channels == ['HBO']`.
  - `test_tmdb_running_series`: `tv/94997` → `year_start == 2022`, `year_end is None`, `running is True`.
  - `test_tmdb_finnish_title_equal_to_original_is_none`: fixture edited in the test (copy, set the `fi` translation title to the original) → `title_fi is None`.
  - `test_tmdb_404_raises`: status 404 → `AdaptationReadError`.
  - `test_tmdb_timeout_raises`: fake raises `requests.Timeout` → `AdaptationReadError`.
  - `test_wikidata_film`: `Q193695` → `kind == 'film'`, `year_start == 1984`, `directors == ['David Lynch']`, `imdb_id == 'tt0087182'`, `title_fi == 'Dyyni'`.
  - `test_wikidata_novel_rejected`: `Q190192` → `NotAnAdaptation`.
  - `test_live_tmdb_and_wikidata` marked `@pytest.mark.network`, skipped without `TMDB_API_KEY`: reads `movie/841` and `Q193695` for real, asserts the year.
- [ ] **Step 3: Run** `pdm run pytest tests/test_adaptation_sources.py -q -m "not network"` → FAIL (module not found).
- [ ] **Step 4: Implement** the three readers. Wikidata labels for directors and broadcasters need a second request (`wbgetentities&ids=…&props=labels&languages=fi|en`); one request for all ids of the item; add that response to the fixtures too.
- [ ] **Step 5: Run** the same command → PASS.
- [ ] **Step 6: Commit** `git add app/adaptation_sources.py scripts/capture_adaptation_fixtures.py tests/fixtures/adaptations tests/test_adaptation_sources.py && git commit -m "Sovitukset: TMDb and Wikidata readers"`

### Task 3: Backend: read on save, and the two routes

**Files:**
- Create: `app/impl_adaptations.py`
- Create: `app/api_adaptations.py` (registered like the other `api_*.py` modules)
- Modify: `app/impl_works.py` (`work_update` after its final commit, `work_tag_add` after its commit: call `read_new_adaptations(work_id)` inside `try/except Exception` that logs and continues)
- Test: `tests/api/test_adaptations.py`

**Interfaces:**
- Consumes: `parse_adaptation_link`, `Adaptation`, `read_tmdb`, `read_wikidata`, `wikidata_fi_label`, `AdaptationReadError`.
- Produces in `app/impl_adaptations.py`:
  - `ADAPTATION_TAGS: dict[int, str] = {401: 'elokuva', 424: 'tv-sarja'}`
  - `read_new_adaptations(work_id: int, *, readers=None) -> None`: if the work has an adaptation tag, read each of its TMDb/Wikidata links with no `adaptation` row (Wikidata only when the work has no TMDb link with the same IMDb id after the TMDb reads), upsert the row (`fetched_at = now()`, `error = None`; on failure `error = str(e)`); then fill a TMDb row's missing `title_fi` from a joined Wikidata link's `wikidata_fi_label`. `readers` is a test seam: `{'tmdb': callable, 'wikidata': callable, 'wikidata_fi': callable}`.
  - `work_adaptation_lines(session, work) -> list[AdaptationLine]` and `adaptation_listing(session) -> list[AdaptationWork]` producing the JSON below.
- Produces routes: `GET /api/adaptations` → `[AdaptationWork]`; `GET /api/works/<int:workid>/adaptations` → `[AdaptationLine]` (`[]` for a work without lines; 404 for no such work).
- JSON shapes (the frontend's `types.ts` mirrors these exactly):
  - `AdaptationLine = {key: str, kind: 'film'|'tv'|None, title_fi: str|None, orig_title: str|None, year_start: int|None, year_end: int|None, running: bool, directors: [str], channels: [str], links: [{source: 'tmdb'|'wikidata'|'imdb', url: str}], read: bool, tmdb_data: bool}` where `key` is `"tmdb:movie/841"`, `"wikidata:Q193695"` or for an IMDb-only line `"imdb:tt0087182"`; `read` false for an unread or failed TMDb/Wikidata link (and for IMDb-only lines); `tmdb_data` true when the shown data came from TMDb (the credit shows only then). Lines sorted by `year_start` (unknown last). Grouping exactly as spec point 7.
  - `AdaptationWork = {id, title, pubyear, author_str, genres: [{abbr, name}], bookseries: {id, name}|None, cover: {image_src, thumb_src}|None, lines: [AdaptationLine]}`; only works with an adaptation tag and at least one line; `cover` from the work's chosen or first cover as on the person page.

- [ ] **Step 1: Write the failing API tests** in `tests/api/test_adaptations.py` (rows and links they create are deleted afterwards, as `test_feedback.py`'s `_clean`; readers are fakes, no network):
  - `test_save_with_tmdb_link_on_tagged_work_reads_it`: admin `PUT /api/works` adding `https://www.themoviedb.org/movie/841-dune` to work 2949 (tagged 401) → 200; one `adaptation` row `tmdb`/`movie/841` with `orig_title == 'Dune'`, `error is None`.
  - `test_tag_added_to_linked_work_reads_it`: work 3272 (has tag 401) with the tag removed first, link added, then `PUT /api/work/3272/tags/401` → row created.
  - `test_untagged_work_reads_nothing`: a work without tag 401/424 saved with a TMDb link → no row.
  - `test_already_read_not_read_again`: second save → the fake reader's call count stays 1.
  - `test_tmdb_down_still_saves`: fake raises `AdaptationReadError('timeout')` → `PUT` 200, the work's link is stored, row `error == 'timeout'`; `GET /api/works/2949/adaptations` → one line with `read == False`.
  - `test_imdb_link_joins_matching_line`: TMDb row with `imdb_id='tt0087182'` + IMDb link on the work → one line with links `tmdb` and `imdb`.
  - `test_imdb_only_line`: only an IMDb link → line `key == 'imdb:tt0087182'`, `kind is None`, `read == False`.
  - `test_wikidata_book_item_not_shown`: a Wikidata link whose fake reader raises `NotAnAdaptation('ei elokuva eikä sarja: Q190192')` → row stored with that `error`; `GET /api/works/2949/adaptations` has **no** line for it.
  - `test_tag_removed_leaves_listing`: after `DELETE /api/work/2949/tags/401`, `GET /api/adaptations` has no entry `id == 2949`.
  - `test_listing_shape`: `GET /api/adaptations` entry for 2949 has every `AdaptationWork` key, `bookseries == {'id': 620, 'name': 'Dyyni'}`.
- [ ] **Step 2: Run** `pdm run pytest tests/api/test_adaptations.py -q` → FAIL.
- [ ] **Step 3: Implement** `impl_adaptations.py`, `api_adaptations.py` and the two calls in `impl_works.py`.
- [ ] **Step 4: Run** `pdm run pytest tests/api/test_adaptations.py tests/api/test_editor_saves.py -q` → PASS; then the whole default suite `pdm run pytest -q -m "not network"` → PASS.
- [ ] **Step 5: Reload the dev backend** (`kill -HUP` gunicorn) and `curl -s localhost:5000/api/adaptations` → `[]` (no links yet in dev).
- [ ] **Step 6: Commit** `git add app/impl_adaptations.py app/api_adaptations.py app/impl_works.py tests/api/test_adaptations.py && git commit -m "Sovitukset: read on save; GET /api/adaptations and /api/works/<id>/adaptations"`

### Task 4: Backend: workstation job for running series and failed reads

**Files:**
- Create: `scripts/adaptations_refresh.py`
- Create: `scripts/systemd/suomisf-adaptations.service`, `scripts/systemd/suomisf-adaptations.timer` (daily, `Persistent=true`), reusing the tunnel and failure-notification pattern of `scripts/similarity_jobs.sh` / `suomisf-similarity*.{service,timer}`
- Create: `docs/adaptations-job.md` (setup and what a run prints, like `docs/similarity-timer.md`)
- Test: `tests/test_adaptations_refresh.py`

**Interfaces:**
- Consumes: `read_new_adaptations`, the readers, `ADAPTATION_TAGS`.
- Produces: `due_for_refresh(session, now: datetime) -> list[Adaptation]` (rows with `running` and `fetched_at < now - 30 days`, plus rows with `error` not null that are not `NotAnAdaptation`), and `main(argv) -> int` that takes a PostgreSQL advisory lock (same key style as the similarity jobs; prints "another run is going; nothing done." and exits 0 when held), refreshes due rows, calls `read_new_adaptations` for tagged works with unread links, and prints one line per item read plus a summary.

- [ ] **Step 1: Write the failing tests**: `test_due_running_series_after_30_days` (running row fetched 31 days ago is due, 29 days not), `test_due_failed_read` (row with `error='timeout'` is due), `test_rejected_wikidata_not_due` (row with the `NotAnAdaptation` message is not due), `test_ended_series_not_due`.
- [ ] **Step 2: Run** `pdm run pytest tests/test_adaptations_refresh.py -q` → FAIL.
- [ ] **Step 3: Implement** the script and units (rejected Wikidata rows carry Task 2's `"ei elokuva eikä sarja"` message, so `due_for_refresh` can tell them apart).
- [ ] **Step 4: Run** the tests → PASS; dry run against dev: `pdm run python scripts/adaptations_refresh.py` prints a summary with nothing to do.
- [ ] **Step 5: Commit** `git add scripts/adaptations_refresh.py scripts/systemd/suomisf-adaptations.* docs/adaptations-job.md tests/test_adaptations_refresh.py && git commit -m "Sovitukset: daily workstation job for running series and failed reads"`. Enabling the timer is the owner's step (documented in `docs/adaptations-job.md`).

### Task 5: Frontend: types and grouping rules

**Files:**
- Create: `src/features/adaptations/types.ts` (`AdaptationLine`, `AdaptationWork` exactly as Task 3's JSON)
- Create: `src/features/adaptations/utils/adaptation-rows.ts`
- Test: `src/features/adaptations/utils/adaptation-rows.test.ts`, fixture `src/features/adaptations/utils/testdata/adaptations.json`, hand-made in the Task 3 shapes (a captured `GET /api/adaptations` replaces it once real links exist). Task 6's E2E seed inserts the same links and rows:
  - 2949 *Dyyni. Ensimmäinen osa*, 2950 *Dyyni. Toinen osa*, 5332 *Dyyni* (all series 620 "Dyyni", author "Herbert, Frank"): each links `tmdb:movie/841` (*Dyyni (Dune)*, David Lynch, 1984, `imdb tt0087182`); 5332 also `tmdb:tv/<id of Frank Herbert's Dune>` (no Finnish title, Sci Fi Channel, 2000, ended).
  - 3653 *Hohto* ("King, Stephen"): `tmdb:movie/694` (*Hohto (The Shining)*, Stanley Kubrick, 1980, `imdb tt0081505`, with its IMDb link) and an IMDb-only link `tt0118460`.
  - 4275 *Linnunradan käsikirja liftareille* ("Adams, Douglas", series 519): `tmdb:tv/<id>` (BBC Two, 1981, ended) and `tmdb:movie/7453` (Garth Jennings, 2005).
  - 3272 *Teemestarin kirja* ("Itäranta, Emmi"): `tmdb:movie/<id of Veden vartija>`, **unread** (`read: false`).
  (TMDb ids marked `<id>` are looked up on themoviedb.org when the fixture is written.)

**Interfaces:**
- Produces:
  - `adaptationTitle(line: AdaptationLine): string` → `"Dyyni: Osa kaksi (Dune: Part Two)"`, `"The Shining"` when `title_fi` null, `""` when both null.
  - `adaptationYears(line: AdaptationLine): string` → `"1984"`, `"2011–2019"`, `"2022–"` (running), `""`.
  - `type AdaptationFilters = { tyyppi: 'elokuvat' | 'tv' | null; kirjailija: string; ohjaaja: string; genre: string | null; teosvuosi: YearRange | null; sovitusvuosi: YearRange | null }` with `YearRange` from `@features/person/utils/list-state`; `readFilters(params: URLSearchParams): AdaptationFilters`, `writeFilters(f: AdaptationFilters): URLSearchParams` (defaults omitted).
  - `filterWorks(works: AdaptationWork[], f: AdaptationFilters): AdaptationWork[]`: a work stays when it matches the work filters and has at least one line matching the line filters; its `lines` are cut to the matching ones.
  - `type SeriesBlock = { kind: 'series'; series: { id: number; name: string }; line: AdaptationLine; works: AdaptationWork[] }`, `type WorkBlock = { kind: 'work'; work: AdaptationWork; lines: AdaptationLine[] }`, `type AuthorGroup = { sortKey: string; label: string; blocks: (WorkBlock | SeriesBlock)[] }`.
  - `groupByAuthor(works: AdaptationWork[]): AuthorGroup[]` (spec points 4 and 8: a line whose `key` appears on ≥2 works of the same `bookseries.id` becomes one `SeriesBlock` and leaves those works' own lines; works left with no lines are not shown as work rows; blocks sorted by title / series name with `localeCompare(…, 'fi')`; authors by `author_str` as stored, label via `naturalName`).
  - `countLines(groups: AuthorGroup[]): { works: number; adaptations: number }` (an adaptation counted once per `key`).

- [ ] **Step 1: Write the failing tests**: titles and years (the four examples above); `groupByAuthor` puts the 1984 Dune shared by 2949, 2950 and 5332 in one `SeriesBlock` for series 620 listing the three works, while 5332's own TV line (*Frank Herbert's Dune*) stays a `WorkBlock` with only that line; a TMDb item on two works of **different** series stays on each `WorkBlock` (Review Focus 3); a work with the same `key` twice shows it once; filters: `tyyppi: 'tv'` keeps only TV lines, `ohjaaja: 'lynch'` (case-insensitive) keeps the 1984 line, `sovitusvuosi: {from: 2015, to: 2025}` keeps a running series that started in 2011 but is still running, `teosvuosi: {from: 1970, to: 1980}` keeps 3653 and 4275; `readFilters(writeFilters(f))` round-trips; `countLines` counts the shared Dune once.
- [ ] **Step 2: Run** `npx vitest run src/features/adaptations` → FAIL.
- [ ] **Step 3: Implement** `types.ts` and `adaptation-rows.ts`.
- [ ] **Step 4: Run** the same → PASS; `npx tsc --noEmit` and `npx oxlint` clean.
- [ ] **Step 5: Commit** `git add src/features/adaptations && git commit -m "Sovitukset: types and grouping rules"`

### Task 6: Frontend: the Sovitukset page

**Files:**
- Create: `src/features/adaptations/sovitukset-page.tsx`, `src/features/adaptations/sovitukset.css` (prefix `sv`, identity tokens and fonts as `person-new.css`)
- Create: `src/features/adaptations/adaptation-line.tsx` (`AdaptationLineView`, shared with Task 7), `src/features/adaptations/tv-icon.tsx`, `src/features/adaptations/tmdb-credit.tsx`
- Create: `public/images/tmdb-logo.svg` (TMDb's official short logo from their logos page; check the file is a plain SVG without scripts before adding)
- Modify: `src/index.tsx` (lazy route `sovitukset`), `src/components/mainmenu.tsx` (Muut → "Sovitukset", url `/sovitukset`, after "Asiasanat")
- Modify (backend repo): `tests/scripts/setup_e2e_db.py` (`seed_e2e_adaptations()`: inserts the `WorkLink` rows and `adaptation` rows behind the Task 5 fixture into `suomisf_test`, idempotent)
- Test: `tests/anon/adaptations.spec.ts`; `tests/admin/identity-dial.spec.ts` only if the page gets the admin SpeedDial (it has nothing to edit: no dial)

**Interfaces:**
- Consumes: Task 5 functions; `CoverGallery` / `GalleryItem` (`src/features/work/new/cover-gallery.tsx`); `naturalName`; `useListState`-style URL handling as the person page.
- Produces: `AdaptationLineView({ line }: { line: AdaptationLine })`: icon (`TvIcon` / `pi pi-video` / `pi pi-question-circle` for an IMDb-only line), title, `· director(s)` or `· channel(s)`, `· years`, links (`target="_blank" rel="noopener"`, labels TMDb / Wikidata / IMDb); IMDb-only text "IMDb-linkki, ei tietoja"; unread text "Tietoja ei ole vielä haettu". `TmdbCredit()`; `TvIcon({ title?: string })` (`role="img"` with `aria-label="Tv-sarja"`).

- [ ] **Step 1: Seed** the E2E data (backend `setup_e2e_db.py`) and check `curl :5001/api/adaptations` during an E2E run returns the six works.
- [ ] **Step 2: Write the failing Playwright tests** in `tests/anon/adaptations.spec.ts`:
  - menu: Muut → Sovitukset opens `/sovitukset`, heading "Sovitukset", lead "Elokuvat ja tv-sarjat, jotka liittyvät bibliografian kirjoihin.".
  - author groups in order (Douglas Adams, Frank Herbert, Emmi Itäranta, Stephen King); the Dyyni series block: series link `/bookseries/620`, its 1984 line "Dyyni (Dune) · David Lynch · 1984", "Perustuu teoksiin:" with links to `/works/2949`, `/works/2950` and `/works/5332`; 5332's own *Frank Herbert's Dune* line under its work row.
  - Hohto: the IMDb-only line "IMDb-linkki, ei tietoja" with its IMDb link; Teemestarin kirja: "Tietoja ei ole vielä haettu".
  - every control: chips Kaikki / Elokuvat / Tv-sarjat (counts, `?tyyppi=tv`), author and director text filters, the genre dropdown (open it, pick one), both year ranges; each reflected in the URL and restored on reload; the count line.
  - a cover opens the gallery; outside links have `target="_blank"`.
  - TMDb credit visible with the logo; phone 390 px: no sideways scroll, filters in the "Suodata" sheet; axe light and dark.
- [ ] **Step 3: Run** `npx playwright test tests/anon/adaptations.spec.ts --project=chromium` → FAIL.
- [ ] **Step 4: Implement** the page, line, icon, credit, route and menu entry.
- [ ] **Step 5: Run** the spec in Chromium and Firefox → PASS; `npx tsc --noEmit`, `npx oxlint`, `npm test` clean; add the spec's line to `tests/README.md`.
- [ ] **Step 6: Commit** frontend `git add src/features/adaptations src/index.tsx src/components/mainmenu.tsx public/images/tmdb-logo.svg tests/anon/adaptations.spec.ts tests/README.md && git commit -m "Sovitukset: the page"`; backend `git add tests/scripts/setup_e2e_db.py && git commit -m "E2E: seed adaptation rows"`.

### Task 7: Frontend: Sovitukset on the work pages

**Files:**
- Create: `src/features/adaptations/work-adaptations.tsx` (`WorkAdaptations` section and `useWorkAdaptations(workId)` with TanStack Query on `works/${id}/adaptations`)
- Modify: `src/features/work/new/work-page-new.tsx` (section `id="sovitukset"` right after the printings `<section className="wn-printings">`; a facts row "Sovitukset" with "N sovitusta ↓" linking `#sovitukset`, only when lines exist)
- Modify: `src/features/work/routes/work-page.tsx` (a `TabPanel header="Sovitukset"` after "Palkinnot", only when lines exist)
- Test: `tests/anon/adaptations.spec.ts` (old page), `tests/admin/work-new.spec.ts` (new page)

**Interfaces:**
- Consumes: `AdaptationLineView`, `TmdbCredit`, `countLines`-style counting of distinct `key`s.
- Produces: `WorkAdaptations({ workId, variant }: { workId: number; variant: 'identity' | 'old' })`: heading "Sovitukset" (identity) or bare list (old tab), the lines, the credit only when a line has `tmdb_data`, and "Kaikki sovitukset →" to `/sovitukset`; renders nothing for `[]`.

- [ ] **Step 1: Write the failing tests**: old page `/works/2949` has a "Sovitukset" tab with the 1984 line; `/works/3653` shows the IMDb-only line; a work without adaptations (`/works/4470`, Ikuisuuden loppu, tagged but unlinked) has no Sovitukset tab. New page (admin, page version "uusi"): `/works/5332` facts row "2 sovitusta ↓" jumps to `#sovitukset`, section under the printings, both lines in year order (1984 film, 2000 series: on a work page the shared series line is shown as an ordinary line), the credit; `/works/4470` has neither row nor section.
- [ ] **Step 2: Run** both specs → FAIL.
- [ ] **Step 3: Implement** `work-adaptations.tsx` and the two page changes.
- [ ] **Step 4: Run** the two specs in Chromium and Firefox, `tests/admin/work-new.spec.ts` whole, `npm test`, `tsc`, `oxlint` → PASS; update `tests/README.md`; set the spec's **Status** to "Implemented YYYY-MM-DD" and the README row.
- [ ] **Step 5: Commit** `git add src/features/adaptations/work-adaptations.tsx src/features/work/new/work-page-new.tsx src/features/work/routes/work-page.tsx tests/anon/adaptations.spec.ts tests/admin/work-new.spec.ts tests/README.md docs/ui-redesign && git commit -m "Sovitukset: section on the work pages"`

## After the tasks

Owner: TMDb key in production `.env`, migration 055 on production, the workstation timer enabled (`docs/adaptations-job.md`), deploy. Pushing and deploying only with the owner's yes.
