# a magazine without issues says so; admin tools open the forms

- **Spec:** `tests/admin/magazine-new.spec.ts`
- **Page:** `/magazines/:id`, magazine and issue forms
- **Role:** admin
- **Data:** magazine 12 (no issues)
- **Checks:** message for a magazine without issues, forms open from the SpeedDial
- **Code:** `79083a5b`

**Aim:** a magazine without issues says so, and an admin can start adding them.

**Steps:**

1. Open the magazine: the page says its issues aren't catalogued yet and has no years.
2. *Muokkaa* and *Uusi numero* open their dialogs.
