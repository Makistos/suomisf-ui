# Awards

**Routes:** `/awards`, `/awards/:id` · **Code:** `src/features/award/routes/awards-page.tsx`, `award-page.tsx`; backend `GET /api/awards`, `/api/awards/:id`
**Status:** Agreed; both pages implemented as admin-only trials in identity style (2026-11-28) · **Updated:** 2026-11-28
**Samples:** the list (41 awards), Hugo (62 winners in the database, https://www.sf-bibliografia.fi/awards/2) and Tähtivaeltaja-palkinto (https://www.sf-bibliografia.fi/awards/8).
**Mockup:** [`../mockups/awards.html`](../mockups/awards.html) with [`awards-data.js`](../mockups/awards-data.js) (real data): `?v=list`, `?v=hugo`, `?v=tv`.

| Before | After (mockup, light) | After (mockup, dark) |
|---|---|---|
| ![before list](../images/awards/before-list.png) | ![after list](../images/awards/after-list.png) | ![after list dark](../images/awards/after-list-dark.png) |
| ![before hugo](../images/awards/before-hugo.png) | ![after hugo](../images/awards/after-hugo.png) | ![after hugo dark](../images/awards/after-hugo-dark.png) |
| ![before mobile](../images/awards/before-hugo-mobile.png) | ![after mobile](../images/awards/after-hugo-mobile.png) | ![after mobile dark](../images/awards/after-hugo-mobile-dark.png) |

More: [after, one category](../images/awards/after-hugo-category.png) · [after, Tähtivaeltaja](../images/awards/after-domestic.png) · [before, Tähtivaeltaja](../images/awards/before-domestic.png).

## What's wrong today

1. **The list is 41 full descriptions** (4,571 px, 8,083 px on a phone) with no winner counts or years.
2. **The award page's important caveat** (only works translated into Finnish are listed) is italic body text.
3. **Winners show surname first** ("Bester, Alfred"), no way to jump to a category, one lone "Voittajat" tab.

## Proposed layout

1. **List:** count sentence, the caveat as a note, filter bar (name, Kaikki / Kotimaiset / Ulkomaiset), two tables (domestic, foreign):
   name with the description clamped to two lines, years, number of winners, number of categories.
2. **Award page:** header with type chip and facts ("62 voittajaa tietokannassa vuosilta 1953–2022, 4 luokkaa"), description clamped with
   "Näytä koko kuvaus", the caveat as a note, links in the sidebar.
3. **Category bar** (sticky) with counts; choosing one shows only that category (in the URL, e.g. `?luokka=…`).
4. **Winners per category** as a table: year, winner (title, author in natural order, or person for personal awards), original title; oldest first.
   Admins keep the SpeedDial (edit, import winners).

## Implementation steps

1. **Backend:** the list returns winner count and year span per award.
2. **Pages:** list tables and filters; award header, category bar, winner tables. Name formatting must handle suffixes:
   the mockup's simple reversal turns "Miller, Walter M., Jr." into "Jr. Walter M. Miller", which the real code must not do.
3. **Tests and wiki.**

## Implementation (2026-11-28): both pages as admin-only trials

Built to the [build rules](../README.md#rules-for-every-redesigned-page-decided-2026-11-24). Admins switch with *Uusi palkintoluettelo*
(`suomisf.awardsPageVersion`) and *Uusi palkintosivu* (`suomisf.awardPageVersion`), or Shift+U; everyone else gets the current pages.
Code: `src/features/award/new/` (pages, `award-state.ts` with Vitest tests, `award-new.css`), switches in
`src/features/award/routes/award-switches.tsx`.

- **Backend, additive only:** `GET /api/awards` adds `winner_count`, `first_year` and `last_year` per award.
- **List:** header "41 palkintoa: 12 kotimaista ja 29 ulkomaista." (not "joiden voittajia on tietokannassa": some have none yet), the
  caveat as a note with a rule, *Lisää palkinto* for admins as on the current page; name search (as typed) and Kaikki / Kotimaiset /
  Ulkomaiset chips with counts; two tables (domestic, foreign) of name with the description clamped to two lines, years, winners and
  categories, every column sorting; awards without winners say "ei voittajia tietokannassa" and sort last. Cards with a sort select
  on a phone. URL: `haku`, `alkupera`, `jarjestys`, `suunta`.
- **Award page:** crumbs; name, "Kotimainen / Ulkomainen palkinto", facts counted from its winners ("62 voittajaa tietokannassa
  vuosilta 1953–2022, 4 luokkaa", categories that have winners); the description clamped with *Näytä koko kuvaus* only when it doesn't
  fit; the caveat as a note on foreign awards (as the current page shows it only there); links and the import source in the
  sidebar. A sticky category bar with counts (when there are several) shows one category at a time (`luokka=paras-romaani`); winners
  per category in the current page's order (category type, then id; no category is "Muu", last), oldest first, `jarjestys=uusin`
  from the Vuosi header. Winner: a person, or a work or story linked with its writers in natural order ("Walter M. Miller, Jr."; story
  writers linked as before); original title when it differs and the original isn't Finnish; a personal award has no original-title
  column. Admin dial as on the current page (Muokkaa, Tuo voittajat when there is a source).
- **Also fixed on the tag page:** a description that fits had kept the clamp's fade on its last line; it is now clamped only when
  it overflows (same component).
- **Tests:** backend `TestAwardsListCounts` in `test_awards.py`; Playwright `tests/admin/awards-new.spec.ts`, `award-new.spec.ts`, the dial
  in `identity-dial.spec.ts`, `tests/anon|user/awards-version.spec.ts`.

### Compared with the live site (2026-11-28)

| Value | Plan | Live (production API) | New pages (dev database) |
|---|---|---|---|
| Awards, domestic | 41 | 41, 12 domestic | 41, 12 domestic |
| Hugo winners, years, categories | 62 | 62, 1953–2022; Paras romaani 35, Paras pitkä novelli 21, Paras pienoisromaani 3, Paras novelli 3 | the same |
| Tähtivaeltaja-palkinto | | 42, 1986–2025, Paras romaani | 42 |
| Grand Master | | 31, 1975–2019, Elämäntyöpalkinto | 31 |

## Open questions

_None._

## Decisions

2026-11-23, project owner:
- The backend change (winner count and year span per award in the list) is fine.
- Winners only; no nominees section.
