# the page lists every work before any search, grouped by author, 200 a page by default

- **Spec:** `tests/admin/bookindex-new.spec.ts`
- **Page:** `/bookindex`
- **Role:** admin
- **Data:** none of its own
- **Checks:** all works without a search, grouped by author, 200 rows a page, totals
- **Code:** `b547efea`

**Aim:** the index shows everything before the reader searches.

**Steps:**

1. Open the page: over 1,000 works, 200 of them shown under their authors.
2. The defaults are not in the URL.
