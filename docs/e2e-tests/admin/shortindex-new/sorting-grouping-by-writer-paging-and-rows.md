# sorting, grouping by writer, paging and rows

- **Spec:** `tests/admin/shortindex-new.spec.ts`
- **Page:** `/shortstoryindex`
- **Role:** admin
- **Data:** Sinisalo's texts, magazine 47's texts
- **Checks:** sorting, grouping by writer, paging, rows per page, long list of publications cut, URL state
- **Code:** `f679fd7b`

**Aim:** a long list can be ordered and paged.

**Steps:**

1. Sort the newest first, then group by writer: the order becomes the writer's and there are group headings.
2. In the magazine's texts go to page 2 and choose 25 rows: the URL and the rows follow.
3. A story published in many places names three of them.
