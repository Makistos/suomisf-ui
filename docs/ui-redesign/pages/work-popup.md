# Work card (hover popup)

**Route:** none: a shared component, first on `/suggestions` (new page) and the front page's *Viimeisimmät lisäykset* (new page)
**Code:** new `src/components/work-card/` (to be written); uses `GET /api/works/:id` (no backend change)
**Status:** Agreed and built (2026-11-29, issue #102); on the admin-trial pages · **Updated:** 2026-11-29
**Samples:** Pimeyden vasen käsi (typical), Tuomiopäivän kirja (five awards), Jaro Karkinen's 138-character title (no description),
Satujen maan taistelu (no cover, no description).
**Mockup:** [work-popup.html](../mockups/work-popup.html)

| Typical (light) | Many awards, a latest addition | Dark |
|---|---|---|
| ![typical](../images/work-popup/typical.png) | ![awards](../images/work-popup/awards.png) | ![dark](../images/work-popup/dark.png) |
| ![long title](../images/work-popup/long-title.png) | ![sparse](../images/work-popup/sparse.png) | ![phone](../images/work-popup/phone.png) |

## What's wrong today

1. **A suggestion card says too little to choose by:** cover, title, author, year, genre abbreviations and *Palkittu*. To learn what
   the book is about you open the work page and come back, once per card. The suggestions plan left this for "a popup window
   with the work's details" ([suggestions.md](suggestions.md), [README](../README.md) later list).
2. **The front page's latest additions** show only a cover, title and author; same problem.
3. **Two older popups exist and neither fits:** the old front page's cover panel (`ImageAccordion`, description only) and the old
   lists' hover tooltip (`WorkTooltip`: authors, title, genres, tags, awards, links in the indigo style). They are separate, and not in
   the identity style.

## Proposed layout

One shared **work card** that opens next to a cover. Three ways were considered (owner chose C, 2026-11-29):

- A, a dialog in the middle with ‹ › to the neighbouring cards: room for everything, but modal and an extra click.
- B, a side panel from the right: the cards stay in view, but on hover its content changes with every card the pointer crosses on
  its way to the panel, and it covers the right-hand cards.
- **C, a small card next to the cover on hover (chosen):** light and fast to skim; the full details stay on the work page.

```
 ┌──────┐   ┌───────────────────────────────────────┐
 │cover │ ◀ │ Ursula K. Le Guin                      │  author(s), links
 │ (on) │   │ Pimeyden vasen käsi                    │  title, serif
 └──────┘   │ The Left Hand of Darkness, 1969        │  original title and year (foreign works)
 Title →    │ ● Science Fiction · Hain-sarja         │  genres; book series (link); year here for domestic works
 work page  │ Palkittu: Hugo 1970, Nebula 1970       │  awards, three then "ja N muuta"
            │ Genly Ai, Maan lähettiläs, on saapunut │  description, at most 5 lines
            │ Talvi-planeetalle …                    │
            │ ─────────────────────────────────────  │
            │ ★ Omistat · 3 painosta, WSOY 1976–1992 │  Avaa teossivu →
            └───────────────────────────────────────┘
```

1. **Opening (desktop):** hovering a **cover** for about 0.3 s opens the card; passing over covers opens nothing. Keyboard focus on the
   card's **title link** opens it too (the cover link is hidden from the keyboard today, `tabIndex={-1}`). It stays open while the pointer
   is on the cover or on the card, so its links can be clicked; it closes when the pointer leaves both (after a short grace, ~0.2 s),
   on Esc, or when another cover opens its own. One card at a time.
2. **Clicks:** the **title goes straight to the work page** (owner). A mouse click on the cover also goes to the page, as now.
3. **Touch screens** (no hover): the first tap on a cover opens the card instead of navigating; the card spans the width under the
   cover, with ×; a tap outside or × closes it. The title still goes to the work page.
4. **Placement:** to the right of the cover, with a pointer at the cover; to the left when there's no room on the right; never off
   screen vertically (shifted up near the bottom). Width 360 px.
5. **Content,** from the work record (fetched when the card opens with the work page's own query key `["work", String(id)]`, so a
   second hover and the work page reuse it; the printings' `owners` and `wishlisted` in that reply give the user's mark through the
   existing `editionIsOwned` / `editionIsWishlisted`, no extra request):
   - **Author(s)** as links (editors "Toim." when there's no writer), as the work page names them.
   - **Title** (serif, long titles wrap and hyphenate only long words, as the front page title).
   - **Original title and year** only when the original title differs from the title; otherwise the year goes on the next line.
   - **Genres** as coloured dots with names; **book series** as a link (with its number when there is one).
   - **Awards:** "Palkittu: Hugo 1970, Nebula 1970"; more than three: the first three and "ja N muuta".
   - **Description:** at most 5 lines, cut with an ellipsis; none, no gap.
   - **Foot:** the printings, "3 painosta, WSOY 1976–1992" (one: "1 painos, Varjo kustannus 2019"); for a signed-in user the star
     **★ Omistat** when they own a printing, else the bookmark **Muistilistalla** when one is wishlisted (as the person page's mark);
     in the latest additions the added printing instead: "Julkaistu: Otava 2000, 2. painos". And **Avaa teossivu →**.
   - Rows without data are left out (no series, no awards, no description).
6. **While loading:** the card opens at once with what the list already has (title, author) and "Haetaan…" for the rest; if the
   request fails: "Tietoja ei saatu haettua." and the link to the work page.
7. **Dark theme** with the identity dark tokens; the card has a hairline border so it separates from the page in both themes.

The card shows no admin tools; admins edit on the work page.

## Shared principles used or added

Uses: the identity style, text over chips, sparse data handled by leaving rows out, phone fit, dark theme. Adds to principles.md:
**hover details** — details on hover open after a pause, stay while the pointer is on the trigger or the popup, open on keyboard focus
too, and open on the first tap on touch screens; a hover popup never holds the only way to an action.

## Implementation steps

UI only; the backend doesn't change. Both host pages are already admin-only trials, so the card is reached only by admins until those
pages become the default.

1. `src/components/work-card/`: `WorkCard` (content from a `Work`, pure rendering: authors, title, original, genres, series, awards,
   description, foot), `useHoverCard` (open/close timing, touch first tap, Esc, one at a time), placement, and `work-card.css` in the
   identity tokens (light and dark). Pure helpers with Vitest: `awardsText`, `printingsText`, `showOriginal`.
2. Kirjaehdotukset (`src/features/suggestion/new/suggestion-page-new.tsx`): covers open the card; title link unchanged; the picked cover
   outlined while its card is open.
3. Front page latest additions (`src/features/front/new/front-page-new.tsx`, `.fn-shelf`): covers open the card for the edition's
   work, with "Julkaistu: …" in the foot. Today the whole shelf item is one link to `/editions/:id`; it becomes a cover (hover target,
   still a link to the edition) and a title link (to `/editions/:id`, which opens the work page with that printing).
4. Docs: this plan's Implementation section, the README status and later list, the suggestions plan, wiki *Ylläpito* (the trial
   pages' sections), and the hover-details rule in principles.md.

## Tests

- **Vitest:** `awardsText` (0, 2, 5 awards), `printingsText` (1, several, a single publisher, several publishers), `showOriginal`
  (foreign, domestic with the same title), the card's rows left out for sparse data.
- **Playwright** (`tests/admin/work-card.spec.ts`), both browsers:
  hover a cover opens the card after the pause with the work's facts (compared with the app's own `/api/works/:id` reply);
  moving onto the card keeps it open and its author link works; leaving closes it; Esc closes it; passing quickly over covers opens nothing;
  keyboard focus on the title opens it; the title click goes to the work page; touch (`hasTouch`) first tap opens, tap outside closes;
  near the right edge it opens to the left; a sparse work (no cover, no description) and a failed request (`page.route` 500);
  latest additions show "Julkaistu: …"; signed-in user with an owned printing sees ★ Omistat (user fixture).
- a11y spec: the open card has no violations, light and dark.
- Full suites before done.

## Implementation (2026-11-29)

Built from [the implementation plan](../implementation/2026-11-29-work-card.md), UI only:

- `src/components/work-card/work-card-text.ts`: authors, original title, awards, printings, *Julkaistu* (the added printing), the user's mark (Vitest).
- `work-card.tsx` + `work-card.css`: the card in the identity tokens, light and dark; loading and error states (Vitest).
- `hover-card.tsx` + `place-card.ts`: 0.3 s open, 0.2 s grace, Esc, one card at a time, keyboard focus on the title, the first touch
  tap (on the tap's end, cancelling the click: Playwright's Firefox sends no click after a tap), placement and the pointer;
  a scroll closes it only after the page moved more than 20 px (a tap's scroll into view arrived just after opening);
  the request retries once instead of the app's three times, so a failure shows within a second or two.
- Kirjaehdotukset: each card's cover is wrapped in the hover card; the open card's cover is outlined.
- Front page: each shelf book is now a cover link and a title link (both to the printing); the book lifts while its card is open.
- `tests/admin/work-card.spec.ts`: hover, staying on the card, leaving, Esc, passing over covers, keyboard, title click, the left
  flip, a failed request, a sparse reply, accessibility light and dark, a touch tap, *Julkaistu* and *Omistat*; Chromium and Firefox.

## Open questions

- None at the time of writing.

## Decisions

- 2026-11-30 (owner): the latest additions' foot says *Julkaistu: Sanoma Magazines Finland 2007*, not *Lisätty: …*: the year is the
  printing's publication year, and *Lisätty* made it read as the date it was added to the database.

- 2026-11-29 (owner): one shared popup for these places (issue #102); first Kirjaehdotukset and the front page's latest additions.
- 2026-11-29 (owner): the hover card (C), not a dialog or a side panel; the title goes straight to the work page.
- 2026-11-29 (owner approved the mockup): contents and behaviour as above; the details (0.3 s, three awards, five lines, the foot texts,
  the left flip) were proposed by the agent and accepted with the mockup.
