# paging, rows per page, sorting and grouping; no covers view

- **Spec:** `tests/admin/bookindex-new.spec.ts`
- **Page:** `/bookindex`
- **Role:** admin
- **Data:** none of its own
- **Checks:** paging, rows per page, sorting, grouping, URL state, no cover view
- **Code:** `be97f774`

**Aim:** a long list can be paged and ordered.

**Steps:**

1. Go to page 2: other works, 201–400. Choose 100 rows: back to page 1.
2. Sort the newest first: the years fall. Sort by author again and turn grouping off: no headings.
3. There is no choice of view.
