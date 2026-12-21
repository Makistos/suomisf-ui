# Kannet shows the same printings as covers, and back

- **Spec:** `tests/admin/publisher-new.spec.ts`
- **Page:** `/publishers/:id?nakyma=kannet`
- **Role:** admin
- **Data:** publisher 387, year 1976
- **Checks:** cover view, URL state
- **Code:** `97795b71`

**Aim:** the same printings can be looked at as covers.

**Steps:**

1. *Kannet*: as many covers as there were rows, each with its printing's link. Click again: the rows are back.
