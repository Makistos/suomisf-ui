# Publisher series

**Routes:** `/pubseries` (list) and `/pubseries/:id` · **Code:** `src/features/pubseries/routes/pubseries-list-page.tsx`, `pubseries-page.tsx`,
`src/features/edition/components/edition-list.tsx`; backend `GET /api/pubseries`, `/api/pubseries/:id`
**Status:** Agreed; both pages implemented as admin-only trials in identity style (2026-11-28) · **Updated:** 2026-11-28
**Sample:** WSOY's Sci-fi-sarja (55 books 1974–1996, https://www.sf-bibliografia.fi/pubseries/180).
**Mockup:** [`../mockups/series.html`](../mockups/series.html) with [`series-data.js`](../mockups/series-data.js) (real data): `?v=ps` Sci-fi-sarja, `?v=pslist` the list.
Shares its pattern with the [book series](bookseries.md) plan.

| Before | After (mockup, light) | After (mockup, dark) |
|---|---|---|
| ![before](../images/pubseries/before-ps-scifi.png) | ![after](../images/pubseries/after-ps-desktop.png) | ![after dark](../images/pubseries/after-ps-desktop-dark.png) |
| ![before list](../images/pubseries/before-ps-list.png) | ![after list](../images/pubseries/after-ps-list.png) | ![after list dark](../images/pubseries/after-ps-list-dark.png) |
| ![before mobile](../images/pubseries/before-ps-mobile.png) | ![after mobile](../images/pubseries/after-ps-mobile.png) | ![after mobile dark](../images/pubseries/after-ps-mobile-dark.png) |

More: [before, whole page](../images/pubseries/before-ps-scifi-full.png) · [after, Kannet view](../images/pubseries/after-ps-covers.png) ([dark](../images/pubseries/after-ps-covers-dark.png)).

## What's wrong today

1. **Books are sorted by author,** so a publisher series' own order (its numbering, or for unnumbered series like Sci-fi-sarja the order it came out in)
   is lost.
2. **The publisher isn't a link,** and "Kustantaja" / "Julkaisuja" are shown as two big labelled values.
3. **Genres as a column of large chips** ("Science Fiction x 51"…).
4. **List page:** 292 series, filters in the header cells, and **8.5 s to load**, because the API returns every edition of every series to count them.
   One name starts with a tab character ("\tOtavan tähtikirjasto…") and sorts first.

## Proposed layout

1. **Header:** name, a "Kustantajan sarja" chip, one line: the publisher (linked), number of books and years,
   and whether the series is numbered.
2. **Books in series order by default:** by series number when the books have one, otherwise by publication year, grouped by decade in the list view.
   **The list is the default view** (decided: text first). "Kannet" shows a cover grid with title, author and year under each cover
   (and the number on the cover when there is one).
   Order toggle: Sarjan järjestys / Kirjoittaja / Nimi. Logged-in users see ★ on books they own.
3. **Sidebar:** genre bars and the series' most frequent authors with counts. Admins keep the SpeedDial (edit, delete).
   With two or more genres each bar filters the printings, as on the publisher page: one genre at a time, a second click or the
   chip in the count line ("2 kirjaa / 55 · Fantasia ×") clears it, the picked one stays among the six shown, `genre=F` in the URL
   (issue #99, 2026-11-29).
4. **List page:** filter bar (name, publisher), table with name, publisher, number of books and years; every column sorts;
   state in the URL; cards on a phone.

## Implementation (2026-11-28): both pages as admin-only trials

Built to the [build rules](../README.md#rules-for-every-redesigned-page-decided-2026-11-24). Admins switch with *Uusi sarjaluettelo*
(`suomisf.pubseriesListVersion`) and *Uusi sarjasivu* (`suomisf.pubseriesPageVersion`), or Shift+U; everyone else gets the current
pages. Code: `src/features/pubseries/new/` (pages, `pubseries-state.ts` with Vitest tests, `pubseries-new.css`), switches in
`src/features/pubseries/routes/pubseries-switches.tsx`.

- **Backend:** `GET /api/pubseriesindex` (42 kB, 0.02 s; the current list's endpoint sends every edition, 4.3 MB, 2.9 s), names
  trimmed; `GET /api/pubseries/:id/summary` (facts, numbered or not, genres in works, the 10 writers with the most books) and
  `/editions`, the publisher page's endpoint scoped to the series (`_filtered` in `impl_publisherpage.py` now takes the scope) with
  a `series` sort: by series number when the series is numbered, otherwise by year.
- **Series page:** crumbs Kustantajien sarjat / publisher; name, "Kustantajan sarja", the facts line (linked publisher, books and
  years, "numeroitu sarja" / "numeroimaton sarja"), description and links; genre bars and the most frequent writers in the sidebar.
  The books are the publisher page's **shared edition rows** (`EditionRows`, one printing a row, the reader's ★ and bookmark), with two
  additions made there for any page: on a series' own page a row starts with its number and doesn't repeat the series (`series`), and
  decade headings (`byDecade`) for an unnumbered series in its own order. Order Sarjan järjestys / Kirjoittaja / Nimi; Lista (default)
  or Kannet (title, author, year; the number before the title); paging 50/100/200; the reader's own count above the list. URL:
  `jarjestys`, `kannet=1`, `sivu`, `riveja`. "Merkittävä sarja" is not shown (decided).
- **List page:** header "291 sarjaa 92 kustantajalta."; name and publisher search (as typed); a table of name, publisher (linked),
  books and years where every column sorts (series without books last); cards with a sort select on a phone. URL: `nimi`,
  `kustantaja`, `jarjestys`, `suunta`.
- **Admin tools** as on the current page: Muokkaa (the current form, with the whole series loaded when opened) and Poista, off while
  the series has books. The delete command checks this itself: a disabled SpeedDial item still runs its command when a click event
  reaches it (found by the test).
- **Tests:** backend `tests/api/test_pubseriespage.py` (and `test_publisherpage.py` after the refactor); Vitest `pubseries-state.test.ts`,
  `decadeGroups` in `edition-rows-utils.test.ts`; Playwright `tests/admin/pubseries-new.spec.ts`, the dial in `identity-dial.spec.ts`,
  `tests/anon|user/pubseries-version.spec.ts`.

### Compared with the live site (2026-11-28)

| Value | Plan | Live (production API) | New pages (dev database) |
|---|---|---|---|
| Series | 292 | 292 | 291 (older database) |
| Sci-fi -sarja | 55 books 1974–1996 | 55, 1974–1996 | 55, 1974–1996, unnumbered |
| Kariston nuorisonkirjoja | | 119, 1918–1969 | 118 (older database), numbered |

### Notes: possible issues on the live site (not fixed here)

1. The current series page's *Poista* is disabled only for the mouse: the same SpeedDial pattern runs the delete command when a
   click event reaches the item (the backend still refuses a series with books).
2. Reprints in a numbered series carry the first printing's number (Kariston nuorisonkirjoja 33: four printings of *Tarzanin paluu*),
   so a number can repeat in the list.

## Shared principles used or added

Same as the [book series](bookseries.md) plan, including "a list with a natural order shows that order by default".

## Implementation steps

1. **Backend:** a light list endpoint (name, publisher, book count, year span) instead of whole editions; trim whitespace from names.
2. **Series page:** header facts, list view by default with a cover-grid option, series-number-or-year order (pure `pubSeriesOrder(editions)`, Vitest), decade groups, sidebar.
3. **List page:** the shared filter bar and table.
4. **Tests and wiki:** Playwright for the default order and view, the list filters; update `SuomiSF‐ohje.md`.

## Tests

- Vitest: numbered series sort by number, unnumbered by year then title.
- Playwright: Sci-fi-sarja opens in the list view, oldest first; publisher links to its page; the list loads without fetching editions; filters survive reload.

## Open questions

_None._

## Decisions

2026-11-22, project owner:
- The backend changes (light list endpoint, trimming names) are fine.
- Remove "Merkittävä sarja" from the UI for now.
- Publisher series open in the list view; the cover grid is an option. Text always comes first in a bibliography.
