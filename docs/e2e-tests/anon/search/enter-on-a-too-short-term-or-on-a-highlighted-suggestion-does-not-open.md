# Enter on a too short term or on a highlighted suggestion does not open the results page

- **Spec:** `tests/anon/search.spec.ts`
- **Page:** `/`, `/works/:id`
- **Role:** visitor
- **Data:** work 10 (Vihreä matka)
- **Checks:** Enter on a too short term, Enter on a highlighted suggestion
- **Code:** `9e22d9b3`

**Aim:** Enter opens the results page only when that is what the reader means.

**Steps:**

1. Type "ma" and press Enter: the page doesn't change.
2. Type "Vihreä matka", move to the suggestion with the arrow key and press Enter: work 10 opens, not the results page.
