# filters, sorting and grouping work as on the book index

- **Spec:** `tests/admin/nonfiction-new.spec.ts`
- **Page:** `/nonfiction`
- **Role:** admin
- **Data:** none of its own
- **Checks:** genre chip, sorting, grouping by author, rows per page, clearing, URL state
- **Code:** `a7809ce8`

**Aim:** the book index's controls work here too.

**Steps:**

1. Choose the genre *Fantasia*: the URL, the count's text and the total follow.
2. Choose the newest first, turn grouping off and choose 50 rows: each is in the URL or on the page.
3. *Tyhjennä*: the URL and the total are as at the start.
