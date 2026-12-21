# tabs by name in the URL; search, condition chips and sort; paging

- **Spec:** `tests/admin/user-pages-new.spec.ts`
- **Page:** `/users/:id`
- **Role:** admin
- **Data:** user 2
- **Checks:** condition chips, sorting, search, tabs, paging, URL state, reload
- **Code:** `f97d2951`

**Aim:** a large collection can be searched, and each list has its address.

**Steps:**

1. Choose the condition K3, the newest first and search "asimov": rows and URL follow; the search is kept after a reload.
2. Open *Muistilista*: no condition column. Open *Luetut*: opinion chips.
3. In the collection go to page 2: rows 26–50.
