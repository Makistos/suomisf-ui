# the order changes the list: newest first keeps the year headings, title and author put the year on each row

- **Spec:** `tests/admin/publisher-new.spec.ts`
- **Page:** `/publishers/:id`
- **Role:** admin
- **Data:** publisher 387
- **Checks:** sorting by age, title and author, URL state
- **Code:** `d6108372`

**Aim:** the list can be ordered in four ways.

**Steps:**

1. The newest first: the first heading is the last year.
2. By title: no headings, and the year is on the row. By author: the URL follows. The oldest first: a plain URL.
