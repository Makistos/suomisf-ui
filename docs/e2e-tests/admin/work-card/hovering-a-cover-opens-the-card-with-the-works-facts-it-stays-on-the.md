# hovering a cover opens the card with the work's facts; it stays on the card and closes after leaving

- **Spec:** `tests/admin/work-card.spec.ts`
- **Group:** on Kirjaehdotukset
- **Page:** `/suggestions`, work card
- **Role:** admin
- **Data:** none of its own
- **Checks:** card opens on hover with the API's facts, stays under the pointer, closes after leaving
- **Code:** `9622486f`

**Aim:** the reader sees a work's main facts without leaving the page.

**Steps:**

1. Hover the first cover: the card has the work's title, original title and link.
2. Move onto the card: it stays open, and its author is a link.
3. Move away: it closes.
