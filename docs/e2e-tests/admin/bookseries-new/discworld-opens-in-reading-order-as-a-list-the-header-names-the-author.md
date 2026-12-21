# Discworld opens in reading order as a list; the header names the author, count, first Finnish year and publisher

- **Spec:** `tests/admin/bookseries-new.spec.ts`
- **Page:** `/bookseries/:id`
- **Role:** admin
- **Data:** series 488 (Kiekkomaailma)
- **Checks:** header facts from the API, list view by default, reading order, author and series not repeated on the rows
- **Code:** `688548f5`

**Aim:** the page tells what the series is and in which order to read it.

**Steps:**

1. Open the series: name, original name, author, number of books and the first Finnish year.
2. The list has 34 books in reading order; the first is number 1, *Magian väri*.
3. The rows don't repeat the only author or the series.
