# order, Kannet and rows are in the URL; covers have title, author and year

- **Spec:** `tests/admin/pubseries-new.spec.ts`
- **Page:** `/pubseries/:id`
- **Role:** admin
- **Data:** series 180
- **Checks:** sorting, cover view, rows per page, paging, URL state, reload
- **Code:** `56d9db23`

**Aim:** the reader chooses how to look at the books, and the view is kept.

**Steps:**

1. Sort by author: no decades. *Kannet*: each cover has a title and an author. Reload: still covers.
2. *Lista*, 50 rows, next page: five books on page 2; each choice is in the URL.
