# Sci-fi -sarja: linked publisher, facts, genres and authors; the books oldest first in decades, as a list

- **Spec:** `tests/admin/pubseries-new.spec.ts`
- **Page:** `/pubseries/:id`
- **Role:** admin
- **Data:** series 180 (Sci-fi -sarja, unnumbered)
- **Checks:** header facts from the API, linked publisher, genres and authors, list view by default, books by decade, series not repeated on its rows
- **Code:** `0d27818f`

**Aim:** the page tells what the series is and lists its books as they came out.

**Steps:**

1. Open the series: publisher, number of books, years and that it has no numbers.
2. The side has its genres and most common authors.
3. The list has all books under decades, the oldest first, and the rows don't repeat the series.
