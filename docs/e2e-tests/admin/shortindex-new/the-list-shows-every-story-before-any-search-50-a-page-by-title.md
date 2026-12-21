# the list shows every story before any search, 50 a page by title

- **Spec:** `tests/admin/shortindex-new.spec.ts`
- **Page:** `/shortstoryindex`
- **Role:** admin
- **Data:** none of its own
- **Checks:** all stories without a search, 50 rows a page, totals, linked titles
- **Code:** `af15ba19`

**Aim:** the index shows everything before the reader searches.

**Steps:**

1. Open the page: heading, page title and a plain URL.
2. The total is over 10,000 stories and articles, and 50 are shown with links.
