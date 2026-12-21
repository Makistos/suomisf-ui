# the series is one block under its first author, counting every work of it and its sub-series

- **Spec:** `tests/admin/adaptation-series.spec.ts`
- **Group:** Sovitukset page
- **Page:** `/sovitukset`
- **Role:** admin
- **Data:** series 375's film
- **Checks:** one block for a series, works counted, cover from its first book, cover gallery opens, no row for a book that links the film, authors as heading
- **Code:** `0577d3e2`

**Aim:** a film of a whole series is listed once, under the series.

**Steps:**

1. Open the page: one block with the series' link, its type, number of works and genre, and the film.
2. The books aren't listed. The cover is of the first book that has one; click it: the gallery opens.
3. The block is under the series' two authors.
