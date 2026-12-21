# Kannet: the gallery goes through every cover of the books shown, from the one clicked; the title goes to the work

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id?nakyma=kannet`, cover gallery
- **Role:** admin
- **Data:** person 2435
- **Checks:** gallery over all the covers shown, book and printing named, title leads to the work
- **Code:** `4aff5313`

**Aim:** in the cover view the reader can leaf through all the books.

**Steps:**

1. Click a cover: the gallery names the book and printing and has more covers than there are books.
2. Next: the book's other printing, then another book. Close it: still the cover view.
3. Click the title: the work opens.
