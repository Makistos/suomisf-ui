# the first tap on a cover opens the card instead of the page; a tap outside closes it

- **Spec:** `tests/admin/work-card.spec.ts`
- **Group:** on a touch screen
- **Page:** `/suggestions`, work card
- **Role:** admin
- **Data:** none of its own
- **Checks:** first tap opens the card, tap outside closes it
- **Code:** `4c9cc654`

**Aim:** the card can be used on a touch screen.

**Steps:**

1. At 400 px wide with touch, tap a cover: the card opens with a *Sulje* button and the page stays.
2. Tap outside: it closes.
