# the catalogue card swaps without moving the page, and "Arvo uudet" draws a new set

- **Spec:** `tests/admin/front-new.spec.ts`
- **Page:** `/`
- **Role:** admin
- **Data:** none of its own
- **Checks:** random books, choosing one, no jumps on the page, new draw
- **Code:** `ff214516`

**Aim:** the reader can look through the drawn books without the page moving.

**Steps:**

1. Click each small cover in turn: its card is shown and the heading below stays in place.
2. A book with a cover tells where the cover is from.
3. *Arvo uudet*: a new set is fetched and its first book is chosen.
