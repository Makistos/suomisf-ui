# admin can create, edit and delete an edition, and the owners panel appears once someone else owns it

- **Spec:** `tests/admin/edition.spec.ts`
- **Page:** `/works/:id?ryhmittely=kaikki`, printing form
- **Role:** admin
- **Data:** work 2; creates a printing and deletes it; Test User owns it in between
- **Checks:** create, edit and delete a printing, other owners' button, checked in the API
- **Code:** `1984daa9`

**Aim:** an admin can manage a printing from start to end and sees when others own it.

**Steps:**

1. SpeedDial › *Uusi painos*: write a marker in *Muuta*, add a translator and save: the printing has its row.
2. Mark it owned by Test User through the API and reload: the row says *Muut omistajat (1)*.
3. Row menu › *Muokkaa*: change the marker; the API has the change.
4. Row menu › *Poista* and confirm: the row and the printing are gone.
