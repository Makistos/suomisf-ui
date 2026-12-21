# work change history lists changes and expands an update

- **Spec:** `tests/anon/work-history.spec.ts`
- **Page:** `/works/:id`, change history dialog
- **Role:** visitor
- **Data:** work 3 (Hevosten laakso)
- **Checks:** change rows, update expands to old values, no delete column
- **Code:** `7876f7a8`

**Aim:** anyone can see how a work's data has changed, but only admins may delete entries.

**Steps:**

1. Open work 3 and *Muutoshistoria*: the dialog lists changes with their editor, a *Uusi* row among them.
2. Open an update row: the changed fields and their old values are shown.
3. There is no *Poista* column.
