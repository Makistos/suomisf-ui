# Kirjaehdotukset (book suggestions)

**Route:** `/suggestions` · **Code:** `src/features/suggestion/routes/suggestion-page.tsx` (current),
`src/features/suggestion/new/` (new); backend `POST /api/searchworks` (`app/impl_works.py`, `search_books`: `random` and `facets` modes)
**Status:** Agreed (2026-11-28); built as an admin-only trial in identity style · **Updated:** 2026-11-28
**Samples:** no choices; Science Fiction from the 1980s and 1990s; Fantasia; a set of choices that leaves nothing.

Added to the redesign on 2026-11-28 at the owner's request; earlier it was left out ([misc.md](misc.md)).

| Before | After (light) | After (dark) |
|---|---|---|
| ![before](../images/suggestions/before-desktop.png) | ![after](../images/suggestions/after-desktop.png) | ![after dark](../images/suggestions/after-desktop-dark.png) |
| ![before phone](../images/suggestions/before-phone.png) | ![after phone](../images/suggestions/after-phone.png) | ![nothing fits](../images/suggestions/after-empty.png) |

## What's wrong today

1. **A six-step wizard hides the choices.** Genre, Alagenre & tyyli, Kotimaa, Julkaisuaika, Pituus and Tarkennukset are steps of a
   stepper: to change the genre after choosing the decade you step back through the panels, and you never see all your choices and
   their effect at once (a summary row under the stepper repeats them as chips).
2. **On a phone the stepper doesn't fit:** its header is 763 px wider than the screen and scrolls sideways inside the page.
3. **The options are inside dropdowns** (MultiSelect), so you can't see what exists or how common it is until you open each one;
   the counts are in the option text, "dystopia (289)".
4. **Nothing is suggested until you choose,** "Aloita rajaamalla teoksia", although a random ten from everything is a fine start.
5. **You don't learn how many works fit,** only whether any do; when nothing fits, the page keeps the *previous* suggestions under a
   warning, so the cards don't match the choices on screen.
6. **The choices aren't in the URL:** a reload or a shared link starts over.
7. **The cards open the work in a new tab** (`target="_blank"`) instead of inside the app.
8. The cards show the genre only as icons, and the award as an unlabelled trophy icon.

## Proposed layout

```
Kirjaehdotukset
Rajaa mieltymystesi mukaan: …                                            (one line on AND/OR)
┌ Rajaukset ─────────────┐  Ehdotukset                                    [Sekoita]
│ Genre   (chips)        │  1 856 teosta sopii valintoihin; tässä 10 niistä satunnaisesti.
│ Alagenre [Hae nimellä] │  [Science Fiction ×] [1980-luku ×]  Aloita alusta
│  dystopia 289 …        │  ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐
│  Näytä kaikki (30)     │  │  │ │  │ │  │ │  │ │  │   cover, title, author, year · genres · Palkittu
│ Tyyli, Kotimaa         │  └──┘ └──┘ └──┘ └──┘ └──┘
│ Julkaisuaika, Pituus   │
│ Muut: palkitut, omat   │
│ ▸ Lisää rajauksia      │
└────────────────────────┘
```

1. **Every choice in view** in a column beside the suggestions (a "Rajaukset (n)" button above them on a phone, closed at first).
   Genres, decades and lengths as chips; the tag groups (alagenre, tyyli, and under *Lisää rajauksia* aihe, tapahtumapaikka,
   tapahtuma-aika, toimija, lista) and the countries as the most common chips with their counts, a name search and *Näytä kaikki*.
2. **The suggestions update at once** and the options narrow to what still has matches (as today), with the count of matching works.
3. **Ten random suggestions from the start;** *Sekoita* draws ten others.
4. **The chosen values as removable chips** above the suggestions, and *Aloita alusta*, always shown and disabled while
   nothing is chosen (issue #101, 2026-11-29; it was *Tyhjennä valinnat*, shown only with choices).
5. **Nothing fits:** "Yksikään teos ei sovi valintoihin." and the advice to remove a choice; no stale cards.
6. **Choices in the URL:** `genre`, `alagenre`, `tyyli`, `maa`, `vuosikymmen`, `pituus` (lyhyt, keski, pitka), `palkitut`, `aihe`,
   `paikka`, `aika`, `toimija`, `lista`, and for a logged-in user `omat` and `luetut=piilota`.
7. **Cards:** cover, title, author, original year, the genres' abbreviations and "Palkittu" in words; they open the work in the app.

## Implementation (2026-11-28): admin-only trial

Built to the [build rules](../README.md#rules-for-every-redesigned-page-decided-2026-11-24): *Uusi ehdotussivu*
(`suomisf.suggestionPageVersion`) or Shift+U; everyone else gets the current page.

- **Backend:** the facet answer of `POST /api/searchworks` gains `total`, the number of matching works (an added field; the current
  page ignores it). Nothing else changes: the page sends the same bodies as today (works, facets, and facets without the decade choice
  so several decades stay choosable).
- **Frontend:** `suggestion-state.ts` (the choices, their URL form, the request body, the chip lists; Vitest), `suggestion-page-new.tsx`,
  `suggestion-new.css`; the switch in `routes/suggestion-switch.tsx`.
- **Tests:** backend `tests/api/test_suggestions.py`; Vitest `suggestion-state.test.ts`; Playwright `tests/admin/suggestion-new.spec.ts`
  (ten at once, choices narrowing the count and the options, the URL and reload, removing and clearing, a subgenre's count equals the
  new total, Sekoita draws ten others, a card opens in the app, the country search, nothing fits, the phone fold, accessibility),
  `tests/anon|user/suggestion-version.spec.ts`.

### Compared with the live site (2026-11-28)

The suggestions are random, so the comparison is of the options for Science Fiction:

| Value | Live (production API) | Dev database |
|---|---|---|
| Tags with SF works | 2,642 (dystopia 310) | 2,368 (dystopia 289); older database |
| Author countries | 35 | 35 |
| Decades | 14 | 14 |
| Matching works | not given (new field) | 1,856 |

## Decisions

2026-11-28, project owner:
- Ten random suggestions show before any choice (as built).
- *Vain omistamani* and *Piilota jo lukemani* stay under *Muut* for now.
- No description line on the cards: hovering a cover (or focusing a title, or the first tap on a touch screen) opens the shared work card
  with the description, awards and printings ([work-popup.md](work-popup.md), built 2026-11-29).

## Shared principles used or added

Uses: filters in the URL, chips with counts, in-app navigation, phone fit, dark theme, page width. No new rules.
