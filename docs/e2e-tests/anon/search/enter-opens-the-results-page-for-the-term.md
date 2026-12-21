# Enter opens the results page for the term

- **Spec:** `tests/anon/search.spec.ts`
- **Page:** `/`, `/search`
- **Role:** visitor
- **Data:** search "maailma"
- **Checks:** Enter opens the results page, suggestions stay closed, field emptied
- **Code:** `a40b6090`

**Aim:** Enter goes straight to all results.

**Steps:**

1. Type "maailma" and press Enter before the suggestions arrive.
2. `/search?q=maailma&titles=1` opens.
3. The late suggestions don't open over the page and the search field is empty.
