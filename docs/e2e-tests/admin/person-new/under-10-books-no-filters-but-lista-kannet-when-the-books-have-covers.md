# under 10 books: no filters, but Lista / Kannet when the books have covers

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id`
- **Role:** admin
- **Data:** person 6824 (three books)
- **Checks:** no filters for a short list, cover view, URL state
- **Code:** `6fa7e05c`

**Aim:** a short list isn't buried under controls.

**Steps:**

1. Open the person: no filters or types, but the choice of view.
2. *Kannet*: three covers. *Lista*: rows again.
