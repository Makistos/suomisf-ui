# admin tools: the edit form opens with the series loaded; delete is off while the series has books

- **Spec:** `tests/admin/pubseries-new.spec.ts`
- **Page:** `/pubseries/:id`, publisher series form
- **Role:** admin
- **Data:** series 180
- **Checks:** delete off while the series has books, form opens with its data
- **Code:** `c812613a`

**Aim:** an admin can edit the series but not delete it while it has books.

**Steps:**

1. *Poista* in the SpeedDial does nothing.
2. *Muokkaa* opens the form with the series' name.
