# Users, profile and admin page

**Routes:** `/users`, `/users/:id`, `/admin` · **Code:** `src/features/user/routes/users-page.tsx`, `profile-page.tsx`,
`src/features/user/components/` (owned-books, read-books, user-stats, collection-stats-dialog, user-collection-charts),
`src/features/admin/routes/admin-page.tsx` and its components; backend `GET /api/users`, `/api/users/:id`, `/api/editions/owned/:id`,
`/api/editions/wishlist/:id`, `/api/works/read/:id`, `/api/users/:id/stats/genres`, `/api/user/:id/collection/stats`
**Status:** Agreed; all three pages implemented as admin-only trials in identity style (2026-11-28) · **Updated:** 2026-11-28
**Samples:** the user list (12 users) and the profile of user 2 (986 editions owned, 47 on the wishlist, 27 read, https://www.sf-bibliografia.fi/users/2).
The admin page needs an admin login, so its before state is described from the code.
**Mockup:** [`../mockups/users.html`](../mockups/users.html) with [`users-data.js`](../mockups/users-data.js) (real data): `?v=owned`, `?v=read`, `?v=stats`,
`?v=users`, `?v=admin`. The yellow bar switches between the profile's owner and another user, and light / dark.

| Before | After (mockup, light) | After (mockup, dark) |
|---|---|---|
| ![before profile](../images/users/before-profile.png) | ![after profile](../images/users/after-profile.png) | ![after profile dark](../images/users/after-profile-dark.png) |
| ![before stats](../images/users/before-profile-stats.png) | ![after stats](../images/users/after-profile-stats.png) | ![after stats dark](../images/users/after-profile-stats-dark.png) |
| ![before users](../images/users/before-users.png) | ![after users](../images/users/after-users.png) | ![after users dark](../images/users/after-users-dark.png) |
| _admin page: four stacked cards (see below)_ | ![after admin](../images/users/after-admin.png) | ![after admin dark](../images/users/after-admin-dark.png) |
| ![before mobile](../images/users/before-profile-mobile.png) | ![after mobile](../images/users/after-profile-mobile.png) | ![after mobile dark](../images/users/after-profile-mobile-dark.png) |

More: after: [profile seen by another user](../images/users/after-profile-visitor.png) ([dark](../images/users/after-profile-visitor-dark.png)),
[luetut](../images/users/after-profile-read.png) ([dark](../images/users/after-profile-read-dark.png)) ·
[admin on a phone](../images/users/after-admin-mobile.png) ([dark](../images/users/after-admin-mobile-dark.png)) ·
before: [luetut](../images/users/before-profile-read.png), [admin page as a visitor](../images/users/before-admin-visitor.png).

## What's wrong today

**Profile (`/users/:id`)**
1. **The whole collection in one table:** 986 rows, **37,896 px on desktop and 59,144 px on a phone**, from a 326 kB response.
2. **Views are a row of outlined buttons** (Omistetut, Muistilista, Luetut, Tilastoja, Kokoelman arvo) with no counts; the last one opens a dialog
   instead of a view. The view is kept in the URL as a number (`?view=4`).
3. **Column headers are codes:** "L", "P", "K"; authors surname first; the "Hinta" colours aren't explained.
4. **Statistics are pie charts** with up to 15 slices and a separate legend; small genres can't be read.
5. **Everything is public:** the collection, wishlist, read list, prices and the collection's total value are returned to anyone without a login.
   Prices are public on edition pages anyway, so that is fine; but the page doesn't tell the owner what others see.
6. Loading and error states are in English ("Loading...", "User not found"); centred title.

**User list (`/users`)**
7. A plain table of 12 users; works, but the role badge is a bright button-like chip, a user named "?" shows as a link, and zeros fill the table.

**Admin (`/admin`)**
8. **Four tools stacked as cards on one page** (random incomplete works, Kirjasampo tags, similar tags, work link sources), each loading its own
   data when the page opens. New tools make the page longer; a tool's choices aren't in the URL. "Uusi teos" and "Uusi henkilö" live
   only in the Ylläpito menu.

## Proposed layout

**Profile**
1. Header: user name, role chip, one facts line ("986 painosta kokoelmassa, 47 muistilistalla, 27 luettua teosta").
   **For the owner:** a note on what others can see.
2. **Tabs with counts:** Kokoelma, Muistilista, Luetut, Tilastot; the tab in the URL by name (`?nakyma=luetut`).
3. **Kokoelma:** filter bar (search, sort, condition chips) and a table: book (title, author in natural order), publisher and year,
   printing ("2. laitos, 9. p." written out), condition, price, note. **Paged on the server**, 25 or 50 rows.
   CSV and PDF export for the owner. **Muistilista** uses the same table; **Luetut** adds the opinion (Pidin / Ihan ok / En pitänyt) as a filter.
4. **Tilastot:** four summary numbers; the collection value as a panel (the existing dialog's breakdown opens from it);
   **genres, publishers and years as horizontal bars** in genre colours instead of pies.

**User list:** count sentence, search and chips (Kaikki, Ylläpitäjät, Kokoelma luetteloitu), table sorted by collection size, a soft role chip,
"–" for empty counts.

**Admin**
1. Header with quick actions (Uusi teos, Uusi henkilö, Muutokset, Käyttäjät).
2. **Tool list on the left:** one entry per tool with a sentence on what it does. New tools are added to the list.
3. **One tool visible at a time** on the same page (decided), the chosen tool in the URL (`/admin?tyokalu=asiasanaparit`), so only that tool loads
   its data. The tools keep their current UI, restyled. The mockup's rows in the similar-tags tool are made-up examples (the real data needs an admin login).
   On a phone the list becomes a scrolling row above the tool.

## Implementation (2026-11-28): the three pages as admin-only trials

Built to the [build rules](../README.md#rules-for-every-redesigned-page-decided-2026-11-24). Admins switch with *Uusi profiilisivu*
(`suomisf.profilePageVersion`), *Uusi käyttäjäluettelo* (`suomisf.usersPageVersion`) and *Uusi ylläpitosivu*
(`suomisf.adminPageVersion`), or Shift+U; everyone else gets the current pages. Code: `src/features/user/new/` (profile, user list,
`user-state.ts` with Vitest tests, `user-new.css`), `src/features/admin/new/admin-page-new.tsx`, switches in
`src/features/user/routes/user-switches.tsx`.

- **Backend:** a new route, `GET /api/users/:id/books` (`app/impl_userbooks.py`), instead of changing the three list endpoints the
  current profile uses (build rule 3): one list a request with paging (25/50), search, the condition or opinion filter, sorts, the
  three counts, and prices for the page's rows only. A collection page is 9 kB in 0.03 s (the whole collection: 333 kB).
- **Profile:** crumbs; name with a soft "Ylläpitäjä" chip; the facts line; for the owner, a note that everything is visible to all
  (decided: public); tabs Kokoelma, Muistilista, Luetut, Tilastot with counts, by name in the URL (`nakyma`). The lists: search (Enter),
  sort, condition chips K5–K1 (collection) or opinion chips (Luetut); a table of book (title linked to the work, author in natural
  order), publisher (linked) and year, printing written out ("2. laitos, 9. painos"), condition, price with its match in words
  ("täsmälleen sama painos", "hyvä vastine"…) instead of unexplained colours, and note; the wishlist has no condition column. Paged on
  the server. *Lataa CSV* and *Lataa PDF* for the owner (the whole list, from the current endpoints; the PDF is landscape A4 in an
  embedded Noto Sans subset, so č, ł and я print).
  **Tilastot:** four numbers (editions, value, pages, shelf space), the value line with *Kokoelman arvon erittely* (the current dialog),
  and bars for genres (genre colours), the ten biggest publishers, printing decades, and read genres when there are any. Cards on a
  phone. URL: `nakyma`, `haku`, `jarjestys`, `kunto`, `mielipide`, `sivu`, `riveja`. Finnish loading and error texts.
- **User list:** the count sentence; name search and chips Kaikki / Ylläpitäjät / Kokoelma luetteloitu (`haku`, `rajaus`); a table
  sorted by collection size with a soft role chip and "–" for empty counts; the user named "?" shows as "nimetön käyttäjä (id 6)".
- **Admin:** quick actions (Uusi teos, Uusi henkilö: the same forms as the menu; Muutokset; Käyttäjät); the tool buttons, each with
  a sentence, in a row above the chosen tool (owner, 2026-11-28: on top instead of the plan's list on the left; the tool has no heading
  of its own, as its button names it), only that tool rendered and loading its data (`tyokalu`: `keskeneraiset`, `kirjasampo`,
  `kirjasampo-puuttuvat` (2026-12-19, ../implementation/2026-12-19-kirjasampo-check.md), `asiasanaparit`, `linkkilahteet`);
  the tools themselves unchanged. On a narrow screen the row scrolls sideways.
- **Tests:** backend `tests/api/test_userbooks.py`; Vitest `user-state.test.ts`; Playwright `tests/admin/user-pages-new.spec.ts`,
  `tests/anon|user/user-pages-version.spec.ts` (including "Ei käyttöoikeutta" at `/admin`).

### Compared with the live site (2026-11-28)

| Value | Plan | Live (production API) | New pages (dev database) |
|---|---|---|---|
| Users | 12 | 12 | 14 (the test users are added to the dev database) |
| User 2: collection, wishlist, read | 986, 47, 27 | 986, 47, 27 | 984, 48, 0 (older database; no read marks) |

## Tilastot rebuilt (owner, 2026-12-13): what the trial dropped, and more

The trial's Tilastot kept four numbers and bars for genres, ten publishers and printing decades; the old *Tilastoja* had more, and the
plan never decided to drop it. The owner asked for all of it back plus new statistics ("build all of them").

- **Sub-tabs Kokoelma / Luetut** (`tilasto=luetut` in the URL, only on the Tilastot tab), as the old page had. Luetut counts works (a
  read mark has no edition), Kokoelma editions; each note says which.
- **Back from the old page:** short stories in the books (a fifth number); original language and work type as bars; *Julkaisut
  vuosittain* (the stats page's chart: Finnish edition year or original year, by language, with a year range; it replaces the decade
  bars); the publisher bars' genre filter and "Kaikki (N)"; every bar label opens the works behind it (`stats/filterworks` limited to
  the user's owned or read works), as the old slices did; the read works' full set.
- **New** (`GET /api/users/:id/stats/more?list=owned|read`): editions per condition K5–K1 (owned only); the ten most-collected
  writers (links to their pages); the writers' nationalities (open the works); "130 / 964 teoksesta on palkittu" with *Näytä palkitut
  teokset* (`filterworks?awarded=1`, new); book series with at least two of the user's works, as "7/9", the ten biggest, with how many
  are complete. Checked on the three real collections (1 033, 443 and 49 books): all five say something even for the small one.
- **Kustantajasarjat** (owner, 2026-12-13): publisher series like the book series: owned counts editions of the series' editions in
  the database (a series is a run of volumes: LIKE Scifi 63/69), read counts works; at least two, the ten biggest, how many complete.
- **Left out:** collection growth by date added (the dates start at the 2024 import); read share and opinions (the dev copy has no read
  marks to check them against).
- **Fixed on the way:** the owned genre counts included the wishlist (K0) and counted editions while the label said works; now owned
  works, the same set the click-through lists.
- The year chart's range starts at the oldest original year (1485 for one collection), which squashes the rest: the old page's chart
  does the same; not changed.

## Shared principles used or added

Uses: tabs with counts and state in the URL, filters above lists, large lists paged on the server, natural name order, genre colours,
tabular data as tables and cards on a phone, dark theme, page width, mixed-case titles, errors with a message and a retry.

No new rules.

## Implementation steps

1. **Backend:** `/api/editions/owned/:id`, `/api/editions/wishlist/:id` and `/api/works/read/:id` take paging, search, sort and filters
   (condition, opinion) and return one page and the total instead of the whole list (986 rows, 326 kB today).
2. **Profile:** header, tabs by name in the URL, shared table with paging, bars for statistics (one small bar component for genres,
   publishers and years), Finnish loading and error states.
3. **User list:** filter bar and table.
4. **Admin:** tool list and a `tyokalu` URL parameter; render only the chosen component (the four components move unchanged).
5. **Tests and wiki:** Playwright for tabs and paging, the owner-only price column, the admin routes; update `SuomiSF‐ohje.md`.

## Tests

- Backend: owned list pages and totals; search and condition filter.
- Playwright: `/users/2?nakyma=luetut` opens Luetut; Kokoelma shows 25 rows and a pager;
  `/admin?tyokalu=asiasanaparit` shows only the similar-tags tool; a visitor at `/admin` gets "Ei käyttöoikeutta".

## Open questions

_None._

## Decisions

2026-11-23, project owner:
- Prices and the collection value may be shown to everyone; edition prices are public already.
- Admin tools stay on one page, with one tool visible at a time.
- The backend change (paging, search, sort and filters on the list endpoints) is fine.
- Anyone can see a user's collection, wishlist and read list; no privacy setting.
