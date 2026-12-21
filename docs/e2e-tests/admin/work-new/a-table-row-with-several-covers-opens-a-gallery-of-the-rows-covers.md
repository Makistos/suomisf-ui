# a table row with several covers opens a gallery of the row's covers

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`, cover gallery
- **Role:** admin
- **Data:** work 1514 (Tolkien, 20 printings)
- **Checks:** cover gallery opens for a row, all covers of a merged row, plain preview for one cover
- **Code:** `079ca3d5`

**Aim:** a row's cover leads to that row's covers.

**Steps:**

1. With every printing on its own row, a printing with two covers opens a gallery of two.
2. By edition, the first row's gallery has the covers of all its 17 printings, as many as its number says.
3. A row with one cover opens a plain preview.
