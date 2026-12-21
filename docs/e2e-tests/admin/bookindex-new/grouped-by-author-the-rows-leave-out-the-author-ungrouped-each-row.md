# grouped by author the rows leave out the author; ungrouped each row starts with it

- **Spec:** `tests/admin/bookindex-new.spec.ts`
- **Page:** `/bookindex?ryhmittely=ei`
- **Role:** admin
- **Data:** Le Guin
- **Checks:** grouping by author, linked author on ungrouped rows
- **Code:** `545ecd90`

**Aim:** the author is named once: in the heading or on the row.

**Steps:**

1. Grouped: the heading has the author, the rows don't.
2. Not grouped: the row starts with the author, who is a link.
