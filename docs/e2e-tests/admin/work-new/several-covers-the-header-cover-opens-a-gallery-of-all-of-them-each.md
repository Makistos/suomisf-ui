# several covers: the header cover opens a gallery of all of them, each with its printing

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`, cover gallery
- **Role:** admin
- **Data:** work 3984 (two covers)
- **Checks:** cover gallery opens from the header, printing named, next cover, original file
- **Code:** `5050bcff`

**Aim:** the header's cover leads to all the work's covers.

**Steps:**

1. The note tells there are two. Click the cover: the gallery names the printing, shows the original file and has two small covers.
2. Next: the other printing. Close it and open it from the note's link.
