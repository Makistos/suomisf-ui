# admin can create, edit and delete a bookseries

- **Spec:** `tests/admin/bookseries.spec.ts`
- **Page:** `/bookseries/:id`, book series form
- **Role:** admin
- **Data:** creates `E2E_TEST_bookseries_…` and deletes it
- **Checks:** create, edit and delete through the forms
- **Code:** `42d573e5`

**Aim:** an admin can manage a book series from start to end.

**Steps:**

1. On series 1 choose *Uusi kirjasarja*, give a name and save: the new series' own page opens.
2. *Muokkaa*: change the name; the heading follows.
3. *Poista* and confirm: the page is left.
