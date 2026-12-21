# admin tools: new and edit forms open; delete asks nothing while the series has books

- **Spec:** `tests/admin/bookseries-new.spec.ts`
- **Page:** `/bookseries/:id`, book series form
- **Role:** admin
- **Data:** series 488
- **Checks:** delete off while the series has books, forms open from the SpeedDial
- **Code:** `602a9655`

**Aim:** an admin can edit and add series but not delete one that has books.

**Steps:**

1. *Poista* in the SpeedDial does nothing.
2. *Muokkaa* opens the form with the series' name; *Uusi kirjasarja* opens an empty one.
