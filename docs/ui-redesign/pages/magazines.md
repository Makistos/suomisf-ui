# Magazines, magazine and issue

**Routes:** `/magazines`, `/magazines/:id`, `/issues/:id` · **Code:** `src/features/magazine/routes/magazines-page.tsx`, `magazine-page.tsx`,
`src/features/issue/routes/issue-page.tsx`; backend `GET /api/magazines`, `/api/magazines/:id`, `/api/issues/:id`
**Status:** Agreed; all three pages implemented as admin-only trials in identity style (2026-11-28) · **Updated:** 2026-11-28
**Samples:** the list (58 magazines), Tähtivaeltaja (168 issues, https://www.sf-bibliografia.fi/magazines/47) and its issue 2/2000 (https://www.sf-bibliografia.fi/issues/767).
**Mockup:** [`../mockups/magazines.html`](../mockups/magazines.html) with [`magazines-data.js`](../mockups/magazines-data.js) (real data): `?v=list`, `?v=mag`, `?v=issue`.
The yellow bar switches visitor / admin and light / dark.

| Before | After (mockup, light) | After (mockup, dark) |
|---|---|---|
| ![before list](../images/magazines/before-list.png) | ![after list](../images/magazines/after-list.png) | ![after list dark](../images/magazines/after-list-dark.png) |
| ![before magazine](../images/magazines/before-magazine.png) | ![after magazine](../images/magazines/after-magazine.png) | ![after magazine dark](../images/magazines/after-magazine-dark.png) |
| ![before issue](../images/magazines/before-issue.png) | ![after issue](../images/magazines/after-issue.png) | ![after issue dark](../images/magazines/after-issue-dark.png) |
| ![before issue mobile](../images/magazines/before-issue-mobile.png) | ![after issue mobile](../images/magazines/after-issue-mobile.png) | ![after issue mobile dark](../images/magazines/after-issue-mobile-dark.png) |

More: [before, covers tab](../images/magazines/before-magazine-covers.png) · [after, Kannet view](../images/magazines/after-magazine-covers.png) ([dark](../images/magazines/after-magazine-covers-dark.png)) ·
phones: [list](../images/magazines/after-list-mobile.png), [magazine](../images/magazines/after-magazine-mobile.png) ([before](../images/magazines/before-magazine-mobile.png), [before list](../images/magazines/before-list-mobile.png)).

## What's wrong today

**List (`/magazines`)**
1. **Three alphabetical columns** of names with "1984 - 2025: 168 numeroa" under each: no type, no sorting (most issues, longest running), no search.
2. **Magazines with no catalogued issues** (15 of 58, e.g. Blimp Attack, Enhörningen) show only a name with nothing under it, so they look broken.
3. Centred title; the intro paragraph is good and stays.

**Magazine (`/magazines/:id`)**
4. **Every issue link repeats the year** that is already the row label ("1984 2 / 1984 3 / 1984 …").
5. **The publisher isn't a link;** the homepage link is labelled with the magazine's own name, so it doesn't say where it goes.
6. **"Kannet" is a wall of images without numbers** or years.
7. Little else: no years in the header, nothing about the contents.

**Issue (`/issues/:id`)**
8. **Uppercase title** ("TÄHTIVAELTAJA 2 / 2000"), the magazine name not a link, a "Takaisin" link that just goes back in history.
9. **Previous / next are bare buttons** that don't say which issue they lead to.
10. **Contents in a "Sisältö" tab as text lines** ("Ken MacLeod: Science fiction ja tulevaisuus, 1998. Suom Toni Jerrman. (Artikkeli)"), stories and articles mixed.

## Proposed layout

**List**
1. Header "Lehdet" with a count sentence ("58 … joista 43:n numerot on luetteloitu") and the existing intro as a quiet note.
2. Filter bar: name search, type chips (Kaikki, Fanzinet, SF-lehdet), "Vain luetteloidut".
3. Table: name, type, years, number of issues; every column sorts; magazines without issues say "numeroita ei ole vielä luetteloitu" instead of an empty row.
   State in the URL; cards on a phone.

**Magazine**
1. Header: name, type chip, one line: publisher (linked), number of issues and years, ISSN; a second line with the **current editor**
   (the editor of the latest issue, e.g. "Päätoimittaja Toni Jerrman (viimeisin numero 4/2025)"); the description under it.
2. **Issues by year, numbers only:** one row per year with the issue numbers as small buttons (the full name in the tooltip) and the count on the right.
   **Lista** is the default (text first); **Kannet** shows the covers by year with the number under each.
3. Sidebar: "Kotisivu" with the address shown, and "Kaikki lehden novellit ja artikkelit", which opens the short story index filtered by this magazine.

**Issue**
1. Header: cover on the left, magazine name (linked) above the issue number, editor and cover artist as labelled rows ("Päätoimittaja", "Kansikuva"),
   pages and size; breadcrumb instead of "Takaisin".
2. **Named navigation:** "‹ Edellinen 1 / 2000 | Kaikki numerot | Seuraava 3 / 2000 ›".
3. **Contents grouped by type** (Novellit, Artikkelit, Runot…) as tables with title (original title and year under it), author and translator.
   All groups use the same column widths. Admins keep the SpeedDial (edit issue, edit contents, delete).
   *Tyypeittäin | Lehden järjestys* (2026-12-07, owner's request): the magazine order is one table in the saved order (the
   order in the magazine and in the contents editor), each row's type under its title; `?jarjestys=lehti` in the URL, grouped
   by default. The backend returns an issue's stories and articles ordered by `issuecontent.id` (the save order).

## Implementation (2026-11-28): the three pages as admin-only trials

Built to the [build rules](../README.md#rules-for-every-redesigned-page-decided-2026-11-24). Admins switch with *Uusi lehtiluettelo*
(`suomisf.magazinesPageVersion`), *Uusi lehden sivu* (`suomisf.magazinePageVersion`) and *Uusi numerosivu* (`suomisf.issuePageVersion`),
or Shift+U; everyone else gets the current pages. Code: `src/features/magazine/new/` (list, magazine, `magazine-state.ts` with Vitest
tests, `magazine-new.css`), `src/features/issue/new/issue-page-new.tsx`, switches in `src/features/magazine/routes/magazine-switches.tsx`.

- **Backend, additive only** (the current pages ignore the new fields): `GET /api/magazines/:id` adds `current_editors` and
  `current_issue` (the Päätoimittaja of the latest issue that names one); `GET /api/issues/:id` adds `prev_cover_number` and
  `next_cover_number`. The list needed no change: `GET /api/magazines` already gives each issue's year (40 kB for 58 magazines), so
  the page counts issues and years itself.
- **List:** header with the count sentence and the intro as a quiet note; name search (as typed), type chips (the types that have
  magazines: Kaikki, Fanzine, SF-lehdet), *Vain luetteloidut*; a table of name, type, years and issues where every column sorts
  (magazines without issues last in the year and count sorts, with "numeroita ei ole vielä luetteloitu"); cards with a sort select on
  a phone. URL: `haku`, `tyyppi`, `luetteloidut=1`, `jarjestys`, `suunta`. Issues with no year recorded show "vuosi puuttuu" (Aikalisä).
- **Magazine:** crumbs; name, type, the facts line (linked publisher, issues and years, ISSN); "Päätoimittaja Toni Jerrman (viimeisin
  tieto: numero 4/2025)", both linked; the description; *Kotisivu* with its address in the sidebar. *Numerot*: Lista (default) with a
  row a year and the numbers without the year (`shortIssueNumber`), each with the full name in its tooltip; *Kannet* the covers by year
  with the number under each (`nakyma=kannet`). Admin dial as on the current page (Uusi lehti, Uusi numero, Muokkaa, Poista).
- **Issue:** crumbs Lehdet / magazine; the cover (with the current page's upload and delete for admins), the magazine linked above the
  number, the subtitle, *Päätoimittaja*, *Kansikuva* (with "oik." and the role's description as before) and *Sivuja* as labelled rows,
  the link and notes; named previous / next by running count with *Kaikki numerot*; contents grouped by type (Novellit, …, Artikkelit,
  Esipuheet, Jälkisanat) in tables of title (original title, year and genres under it), writer and translator with the same column
  widths, cards on a phone. Admin dial as on the current page (Muokkaa, Artikkelit ja novellit, Poista numero).
- **Left out:** the sidebar's "Kaikki lehden novellit ja artikkelit": the short story search takes no filters from the URL, so there
  is nothing to link to yet; it belongs to the [short story index](short-index.md) redesign.
- **Tests:** backend `test_magazines_issues.py` (current editor, named neighbours); Playwright `tests/admin/magazines-new.spec.ts`,
  `magazine-new.spec.ts`, `issue-new.spec.ts`, both dials in `identity-dial.spec.ts`, `tests/anon|user/magazines-version.spec.ts`.

### Compared with the live site (2026-11-28)

| Value | Plan | Live (production API) | New pages (dev database) |
|---|---|---|---|
| Magazines, catalogued | 58, 43 | 58, 43 | 58, 43 |
| Tähtivaeltaja issues, years | 168 | 168, 1984–2025 | 168, 1984–2025 |
| Current editor | Toni Jerrman (4/2025) | Toni Jerrman edits the latest issues | Toni Jerrman, numero 4/2025 |
| 2 / 2000 contents | Novellit (2), Artikkelit (3) | 2 Novelli, 3 Artikkeli; editor Toni Jerrman, cover Eliza Maria Sandell | the same |

### Notes: possible issues on the live site (not fixed here)

1. One magazine (Aikalisä) has catalogued issues without a year; the current list then prints nothing for its years.
2. The current issue page's *Poista numero* passes the issue id where the confirm popup expects a click event.

## Shared principles used or added

Uses: filters above lists, state in the URL, natural order (issues in number order), text first (Lista default, Kannet as an option),
named previous / next (as on the work page's series navigator), tabular data as tables and cards on a phone, mixed-case titles, dark theme, page width.

No new rules.

## Implementation steps

1. **Backend:** the list response adds the year span and issue count per magazine (it already returns all issues; a lighter response would do).
   The magazine response adds the current editor (the "Päätoimittaja" of the latest issue).
2. **List page:** the shared filter bar and table; the empty-magazine text.
3. **Magazine page:** header facts, year rows with short issue numbers (pure `shortIssueNumber("2 / 1984")` → "2", Vitest), Lista / Kannet in the URL.
4. **Issue page:** header with labelled people, named previous / next, contents grouped by type in tables.
5. **Tests and wiki:** Playwright for the list filters, the year rows, the named navigation and the content groups; update `SuomiSF‐ohje.md`.

## Tests

- Vitest: `shortIssueNumber` ("2 / 1984" → "2", "3B / 1985" → "3B", odd formats unchanged), grouping contents by type.
- Playwright: Tähtivaeltaja shows its current editor; the list sorts by issue count; empty magazines show the note; Tähtivaeltaja opens in Lista with 1984 as the first row; the issue page links
  to 1 / 2000 and 3 / 2000 by name; contents show "Novellit (2)" and "Artikkelit (3)".

## Open questions

_None._

## Decisions

2026-11-22, project owner:
- The backend change (year span and issue count in the list, current editor in the magazine response) is fine.
- No editors over time; the magazine page shows only the current editor.
