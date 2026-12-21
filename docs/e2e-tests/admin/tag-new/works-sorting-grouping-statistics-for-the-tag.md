# works: sorting, grouping, statistics for the tag

- **Spec:** `tests/admin/tag-new.spec.ts`
- **Page:** `/tags/:id`
- **Role:** admin
- **Data:** tag 303 (kyberpunk)
- **Checks:** sorting, grouping by author, statistics panel from the API, URL state
- **Code:** `72b1132c`

**Aim:** the book index's controls work for one tag's works.

**Steps:**

1. Sort the newest first and turn grouping off: no group headings.
2. *Tilastot tästä hausta*: as many genre bars as in the API's answer, and the URL gets `tilastot=1`.
