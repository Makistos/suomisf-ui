# Short story index

**Route:** `/shortstoryindex` ("Novellit" in the menu) · **Code:** `src/features/short/routes/short-search-page.tsx`, `src/features/short/components/shorts-list.tsx`;
backend `POST /api/searchshorts`
**Status:** Agreed; implemented as an admin-only trial in identity style (2026-11-28) · **Updated:** 2026-11-28
**Sample:** https://www.sf-bibliografia.fi/shortstoryindex, searched for person "Sinisalo" (175 hits).
**Mockup:** [`../mockups/index.html?k=shorts`](../mockups/index.html) with [`index-data.js`](../mockups/index-data.js) (real results).
It shares its pattern with the [book index](book-index.md); see that plan for the common parts (filter panel, letter bar, URL state, paging).

| Before | After (mockup, light) | After (mockup, dark) |
|---|---|---|
| ![before](../images/short-index/before-shorts-search.png) | ![after](../images/short-index/after-shorts-desktop.png) | ![after dark](../images/short-index/after-shorts-desktop-dark.png) |
| ![before mobile](../images/short-index/before-shorts-empty-mobile.png) | ![after mobile](../images/short-index/after-shorts-mobile.png) | ![after mobile dark](../images/short-index/after-shorts-mobile-dark.png) |

More: [before, empty](../images/short-index/before-shorts-empty-desktop.png) · [after, whole page](../images/short-index/after-shorts-full.png).
Dark: [desktop](../images/short-index/after-shorts-desktop-dark.png), [phone](../images/short-index/after-shorts-mobile-dark.png),
[whole page](../images/short-index/after-shorts-full-dark.png).

## What's wrong today

1. **A narrow centred form:** eight fields stacked in one column, 735 px tall even on a wide screen, before any result.
2. **"Henkilö" matches every role without saying so.** Searching "Sinisalo" returns her stories, but also articles by others where she only appears
   (e.g. "150000 markan adrenaliinishokki!" by Pekka Supinen), with nothing to tell them apart.
3. **No count, no sort, no paging:** 175 hits make a 9,610 px page of dense text lines ("Johanna Ahonen: Ensi kertaa peikkoa kyydissä, 2000. (Artikkeli) Spin 6 / 2000.").
4. **Nothing is in the URL;** the page starts empty with no way to browse.
5. Centred title "Novellitietokanta"; floating labels; "Vain palkitut" as a lone checkbox.

## Proposed layout

The same structure as the book index (header, filter panel, results header with count, rows, paging). Specific to short stories:

1. **Header** "Novellit ja artikkelit" (was "Novellit", changed 2026-11-29) with one sentence; with no filters, every short story, paged.
2. **Filter panel:** person **plus a role** (default "Kaikki roolit", as the person search works today; Kirjoittaja, Suomentaja, Esiintyy), title, original title, year range, magazine;
   **type chips** (Novelli, Pitkä novelli, Pienoisromaani, Raapale, Runo, Filk-laulu, Artikkeli, Esipuhe, Jälkisanat); "Vain palkitut" as a switch.
   On a phone the first two fields show and the rest open from "Lisää rajauksia".
3. **Results header:** count ("12 345 novellia ja artikkelia"; with one type picked it names the type, "57 runoa"; with several,
   "9 tekstiä"; 2026-11-29) and what was searched (text fields search on Enter or "Hae", chips and selects at once), sort (title, author, year), "Ryhmittele kirjoittajittain", everything in the URL
   (`/shortstoryindex?henkilo=sinisalo&rooli=kirjoittaja&tyyppi=novelli`).
4. **Rows:** title, authors (the searched person in bold), where it was published (books and magazine issues as links, "ja 3 muuta" after three),
   type and year on the right, an award marker when it has won one. When the searched person isn't an author of the hit, a small
   "Sinisalo: muu rooli" label says why it's there.
5. **Paging:** 25 or 50 per page.

## Implementation (2026-11-28): admin-only trial

Built to the [build rules](../README.md#rules-for-every-redesigned-page-decided-2026-11-24). Admins switch with *Uusi novellihakemisto*
(`suomisf.shortindexPageVersion`) or Shift+U; everyone else gets the current search. Code: `src/features/short/index/` (page,
`short-index-state.ts` with Vitest tests), the switch in `src/features/short/routes/short-index-switch.tsx`; the page uses the book
index's stylesheet and layout, so the two indexes look alike.

- **Backend:** a new route, `GET /api/shortindex` (`app/impl_shortindex.py`): paging (25/50), totals, sorts (title, first writer, year,
  newest; empty years last), the person with a role filter (every role by default, decided), title and original title from the start
  of a word, years, magazine, several types, awarded only, and per row the searched person's roles (`matched_roles`). A page is 31 kB;
  "Sinisalo" takes 0.16 s and 31 kB, where `POST /api/searchshorts` sends all 175 (329 kB). That endpoint is unchanged.
- **Page:** header "Novellit ja artikkelit" with the total; the filter panel (Henkilö, Nimi, Henkilön rooli, Alkuperäinen nimi, Vuodet, Lehti, Kansallisuus (the credited writer's country, as in the book index; #109); type
  chips; *Vain palkitut*), text fields on Enter or *Hae*, chips and selects at once; on a phone the first two fields and *Lisää
  rajauksia*. Results header with the count and what was searched, sort, *Ryhmittele kirjoittajittain* (which sorts by writer). Paging.
  URL: `henkilo`, `rooli`, `nimi`, `alkunimi`, `vuodet=1990-1999`, `lehti`, `tyyppi=novelli,artikkeli`, `palkitut=1`, `jarjestys`,
  `ryhmittely=1`, `sivu`, `riveja`.
- **Rows:** shared with the tag page (`src/features/short/rows/StoryRows`, moved out of the tag page so both follow one format):
  writers (the searched person in bold), title, original title and year, translators, where it was published ("ja 3 muuta" after three
  here), the type for anything but a Novelli, genres, and a trophy when it has won an award. When the searched person isn't a writer
  of the hit, a line says why it's there, naming the role ("Sinisalo: esiintyy", "Sinisalo: suomentaja", otherwise "Sinisalo: muu
  rooli").
- **The magazine page** (trial) now has *Kaikki lehden novellit ja artikkelit*, which opens this index filtered by the magazine
  (`/shortstoryindex?lehti=47`); it had been left out because the current search takes nothing from the URL.
- **Tests:** backend `tests/api/test_shortindex.py`; Vitest `short-index-state.test.ts`, `story-rows-utils.test.ts`; Playwright
  `tests/admin/shortindex-new.spec.ts`, `tests/anon|user/shortindex-version.spec.ts`, the link in `magazine-new.spec.ts`.

### Compared with the live site (2026-11-28)

| Value | Plan | Live (`POST /api/searchshorts`) | New index (dev database) |
|---|---|---|---|
| "Sinisalo" (any role) | 175 | 175 | 175 |
| Tähtivaeltaja's stories and articles | | 1,241 | 1,241 |
| Awarded | | 193 | 193 |

### Notes: possible issues on the live site (not fixed here)

1. The current search's *Alkuperäinen nimi* gives a 500 on the live site too: `search_shorts` filters on `ShortStory.orig_name`, but
   the column is `orig_title`.

## Shared principles used or added

Same as the [book index](book-index.md), including the new rule that large lists are paged on the server.

## Implementation steps

1. **Backend:** `searchshorts` gets paging and totals, sorting, the person's role as a filter, multi-select types, and a lighter payload
   (title, authors, type, year, where published, award flag).
2. **Shared index component** from the book index plan; short story rows; the "muu rooli" label from the person's role in each hit.
3. **Tests and wiki:** update the short story search part of `SuomiSF‐ohje.md`.

## Tests

- Backend: paging, role filter (Sinisalo as writer vs any role), type multi-select, awarded only.
- Playwright: list shows before any search; role filter narrows "Sinisalo" to her own texts; URL keeps filters across reload; phone filters collapse.

## Open questions

_None._

## Decisions

2026-11-22, project owner:
- The backend change (paging, totals, sorting, role filter, multi-select types, lighter payload) is fine.
- The person filter keeps today's behaviour: it matches every role by default ("Kaikki roolit"); the role select narrows it.
- Results update as in the book index: text fields on Enter or "Hae", chips and selects at once.
