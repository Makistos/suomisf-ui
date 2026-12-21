# filters: any author of the series, its genre, any of its works' years

- **Spec:** `tests/admin/adaptation-series.spec.ts`
- **Group:** Sovitukset page
- **Page:** `/sovitukset?kirjailija=…`, `?genre=…`, `?teosvuosi=…`
- **Role:** admin
- **Data:** series 375's film
- **Checks:** author, genre and year filters cover a whole series
- **Code:** `493da44f`

**Aim:** a series is found by any of its authors, genres and years.

**Steps:**

1. Open the page with the second author, with the genre and with the year of one book: the block is there each time.
2. With years none of the books has it isn't.
