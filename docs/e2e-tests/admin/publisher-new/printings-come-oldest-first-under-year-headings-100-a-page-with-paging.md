# printings come oldest first under year headings, 100 a page, with paging and rows per page

- **Spec:** `tests/admin/publisher-new.spec.ts`
- **Page:** `/publishers/:id`
- **Role:** admin
- **Data:** publisher 387
- **Checks:** oldest first under years, 100 rows a page, paging, rows per page, URL state
- **Code:** `9af02eda`

**Aim:** a long list of printings can be paged in order.

**Steps:**

1. Open the publisher: 100 printings under rising years.
2. Go to page 2: 101–200. Choose 50 rows: back to page 1. Next and previous work.
