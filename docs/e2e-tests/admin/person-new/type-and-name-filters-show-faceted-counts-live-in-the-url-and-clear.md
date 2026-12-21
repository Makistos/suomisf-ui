# type and name filters show faceted counts, live in the URL and clear together

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id`
- **Role:** admin
- **Data:** person 2286 (Stephen King, 81 books)
- **Checks:** type chips, name filter, URL state, clearing
- **Code:** `706b3e23`

**Aim:** a long list of books can be narrowed.

**Steps:**

1. Choose *Kokoelmat* and type "yö": every title fits and both are in the URL.
2. *Tyhjennä*: 81 books.
