# Book series

**Routes:** `/bookseries` (list) and `/bookseries/:id` · **Code:** `src/features/bookseries/routes/bookseries-list-page.tsx`, `bookseries-page.tsx`,
`src/features/work/components/work-list.tsx`; backend `GET /api/bookseries`, `/api/bookseries/:id`
**Status:** Agreed; both pages implemented as admin-only trials in identity style (2026-11-28) · **Updated:** 2026-11-28
**Samples:** Kiekkomaailma (Discworld, 34 books, https://www.sf-bibliografia.fi/bookseries/488) and Soturikissat (Warriors, 10 subseries, https://www.sf-bibliografia.fi/bookseries/374).
**Mockup:** [`../mockups/series.html`](../mockups/series.html) with [`series-data.js`](../mockups/series-data.js) (real data): `?v=bs` Kiekkomaailma, `?v=sub` Soturikissat,
`?v=bslist` the list. The same mockup has the [publisher series](pubseries.md). The yellow bar switches visitor / logged-in / admin and light / dark.

| Before | After (mockup, light) | After (mockup, dark) |
|---|---|---|
| ![before](../images/bookseries/before-bs-discworld.png) | ![after](../images/bookseries/after-bs-desktop.png) | ![after dark](../images/bookseries/after-bs-desktop-dark.png) |
| ![before subseries](../images/bookseries/before-bs-soturikissat.png) | ![after subseries](../images/bookseries/after-bs-sub.png) | ![after subseries dark](../images/bookseries/after-bs-sub-dark.png) |
| ![before list](../images/bookseries/before-bs-list.png) | ![after list](../images/bookseries/after-bs-list.png) | ![after list dark](../images/bookseries/after-bs-list-dark.png) |
| ![before mobile](../images/bookseries/before-bs-mobile.png) | ![after mobile](../images/bookseries/after-bs-mobile.png) | ![after mobile dark](../images/bookseries/after-bs-mobile-dark.png) |

More: [before, whole Discworld page](../images/bookseries/before-bs-discworld-full.png) · [after, whole page](../images/bookseries/after-bs-full.png) ·
[after, Finnish publication order, logged in](../images/bookseries/after-bs-finnish-user.png) ([dark](../images/bookseries/after-bs-finnish-user-dark.png)).

## What's wrong today

1. **Books are in title order, not reading order.** Discworld starts with no. 26 "Aikavaras"; the series number is buried in each line
   ("Kiekkomaailma 26. Suom. …"). The order a reader needs is lost.
2. **Nothing shows that the series was published out of order in Finnish:** "Mort" (no. 4) and "Noitasiskokset" (no. 6) came out in 1993–94,
   no. 1 only in 2000.
3. **Subseries are a bare list of large links** (Soturikissat has ten) with no book counts or years, and nothing adds them up.
4. **The header says little:** no author, no number of books, no publisher or years. The original name is an `<h2>` that is always rendered,
   empty when there's no original name (the condition before it does nothing: `{data.orig_name && data.orig_name !== ''} <h2>…`).
5. **One "Kirjat" tab,** a "group by author" checkbox for a one-author series, the pink "Tilastoja" button, text lines with genre codes.
6. **List page:** 867 series in a `DataTable` with filters in the header cells; 3.6 s to load (the API returns every work of every series to count them);
   no years. The "Merkittävä sarja" flag is set on only 1 of 867 book series.

## Proposed layout

1. **Header:** name, original name (only when there is one), a "Kirjasarja" chip, one line of facts:
   authors, number of books (and how many in subseries), first Finnish publication year and publishers. The description under it.
   A subseries shows "Osa sarjaa …" linking to its parent.
2. **Alasarjat** (when the series has subseries): one card per subseries with its book count and the original publication years, oldest first,
   plus the total in the heading ("10 sarjaa, 61 kirjaa").
3. **Books in reading order by default:** a big series number, cover, title, original title and year, translator; on the right the first Finnish
   edition (publisher, year) and the printing count. A book that came out in Finnish before lower-numbered ones gets a small
   "ennen aiempia osia" note. Order toggle: **Sarjan järjestys** (default) / **Suomennosjärjestys** / **Nimi**; view **Lista** / **Kannet**
   (the cover grid shows the number on each cover). Logged-in users keep the ★ for books they own.
4. **Sidebar:** genre bars and links. Admins keep the SpeedDial (new series, edit, delete).
   With two or more genres each bar filters the books, as on the publisher page: one genre at a time, a second click or the
   chip in the count line ("4 kirjaa / 25 lukujärjestyksessä · Science Fiction ×") clears it, `genre=SF` in the URL (issue #99, 2026-11-29).
5. **List page:** filter bar (name, author, "Vain pääsarjat"), table with name, original name, authors, number of books and
   years; subseries show "osa sarjaa …" under the name; every column sorts; state in the URL; cards on a phone.

## Implementation (2026-11-28): both pages as admin-only trials

Built to the [build rules](../README.md#rules-for-every-redesigned-page-decided-2026-11-24). Admins switch with *Uusi kirjasarjaluettelo*
(`suomisf.bookseriesListVersion`) and *Uusi kirjasarjan sivu* (`suomisf.bookseriesPageVersion`), or Shift+U; everyone else gets the
current pages. Code: `src/features/bookseries/new/` (pages, `bookseries-state.ts` with Vitest tests, `bookseries-new.css`), switches in
`src/features/bookseries/routes/bookseries-switches.tsx`.

- **Backend:** `GET /api/bookseriesindex` (200 kB, 0.04 s; the current list sends every work, 4.4 MB) and
  `GET /api/bookseries/:id/summary` (authors, own and subseries counts, first Finnish year, publishers of the first printings, genres,
  subseries cards). The books come from `GET /api/bookindex` with the new `bookseries` filter and sorts `series` (`bookseriesorder`,
  then the number) and `finnish` (each work's first printing), and `covers=1` for Kannet.
- **Series page:** crumbs (with the parent for a subseries); name, the original name only when there is one (fixes the empty `<h2>`),
  "Kirjasarja", "Osa sarjaa …" for a subseries; the facts line "Terry Pratchett. 34 kirjaa, suomeksi vuodesta 1993. Karisto." (and "ja N
  alasarjoissa"); description; genre bars and links in the sidebar. *Alasarjat*: a card per subseries with its original name, books and
  years, oldest first, and the total in the heading ("10 sarjaa, 61 kirjaa"). Books in **Sarjan järjestys** by default, then
  Suomennosjärjestys or Nimi; Lista (default) or Kannet (the number on each cover). URL: `jarjestys`, `kannet=1`, `sivu`.
- **Rows:** the book index's text row (owner, 2026-11-26: the agreed row is reused on every work list) instead of the plan's cover row,
  with the series number in front (`lead`) and the series not repeated on its own page (`hideSeries`); a one-writer series leaves the
  writer out of the rows, as the header names them. "ennen aiempia osia" (kept, decided) under a book whose first Finnish printing is
  earlier than that of a book before it in reading order (`publishedBeforeEarlier`): in Discworld Mort, Noitasiskokset, Vartijat hoi!
  and Viikatemies.
- **List page:** header with the count and how many are subseries; name (or original name) and writer search, *Vain pääsarjat*; a table
  of name ("osa sarjaa …" under a subseries), original name, writers, books and years, the count and years sorting; cards on a phone.
  URL: `nimi`, `tekija`, `paasarjat=1`, `jarjestys`, `suunta`. "Merkittävä sarja" is not shown (decided).
- **Admin tools** as on the current page: Uusi kirjasarja, Muokkaa (the current form, the series loaded when opened), Poista (off while
  the series has books, and guarded in the command).
- **Tests:** backend `tests/api/test_bookseriespage.py`; Vitest `bookseries-state.test.ts`; Playwright `tests/admin/bookseries-new.spec.ts`,
  the dial in `identity-dial.spec.ts`, `tests/anon|user/bookseries-version.spec.ts`.

### Compared with the live site (2026-11-28)

| Value | Plan | Live (production API) | New pages (dev database) |
|---|---|---|---|
| Series | 867 | 867 | 867 |
| Kiekkomaailma | 34 books | 34, no subseries | 34; first Finnish printing 1993 (Noitasiskokset) |
| Soturikissat | 10 subseries | 6 books, 10 subseries | 6 books and 61 in 10 subseries |

## Shared principles used or added

Uses: compact rows, title next to every cover, genre bars and colours, filters above lists, state in the URL, empty values last,
real main menu per role, dark theme, page width.

New rule from this plan:
- A list that has a natural order (series number, issue number) shows that order by default; title order is an option.

## Implementation steps

1. **Backend:** a light list endpoint (name, original name, authors, book count, year span, parent) instead of whole works;
   series pages return each book's first Finnish edition, printing count and translators (or the page derives them from the editions it already gets).
   Subseries with their book counts and year spans.
2. **Series page:** header facts, subseries cards, ordered book rows (shared compact row with a number column), order and view toggles in the URL.
   Pure `seriesOrder(works, order)` and `publishedBeforeEarlier(works)` with Vitest tests (Discworld fixture: Mort and Noitasiskokset flagged).
3. **Fix the empty `<h2>`** (render only when `orig_name` is set).
4. **List page:** filter bar and table from the people list pattern.
5. **Tests and wiki:** Playwright for default reading order, the toggles in the URL, subseries cards; update `SuomiSF‐ohje.md`.

## Tests

- Vitest: series-number sort with missing or non-numeric numbers last; "published before earlier volumes" detection.
- Playwright: Discworld opens in reading order (no. 1 first); Suomennosjärjestys puts Noitasiskokset (1993) first; Soturikissat shows ten subseries cards
  with counts; list filters and sorting survive reload.

## Open questions

_None._

## Decisions

2026-11-22, project owner:
- The backend changes (light list endpoint, first edition and printing count per book, subseries counts) are fine.
- Keep the "ennen aiempia osia" note.
- Remove "Merkittävä sarja" from the UI for now (header chip, list marker, filter); the data stays in the database.
- Series open in the list view; text always comes first in a bibliography, covers are an option.
