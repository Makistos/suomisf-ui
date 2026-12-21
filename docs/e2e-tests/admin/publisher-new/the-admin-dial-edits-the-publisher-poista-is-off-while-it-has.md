# the admin dial edits the publisher; Poista is off while it has printings

- **Spec:** `tests/admin/publisher-new.spec.ts`
- **Page:** `/publishers/:id`, publisher form
- **Role:** admin
- **Data:** publisher 387; nothing is saved
- **Checks:** delete off while the publisher has printings, form opens with its data
- **Code:** `13961005`

**Aim:** an admin can edit the publisher but not delete it while it has printings.

**Steps:**

1. In the SpeedDial *Poista* is off and *Muokkaa* isn't.
2. *Muokkaa* opens the form with the name; close it.
