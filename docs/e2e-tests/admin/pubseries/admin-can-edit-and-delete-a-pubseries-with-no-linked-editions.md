# admin can edit and delete a pubseries with no linked editions

- **Spec:** `tests/admin/pubseries.spec.ts`
- **Page:** `/pubseries/:id`, publisher series form
- **Role:** admin
- **Data:** publisher series 227 (no editions); renames and deletes it
- **Checks:** edit and delete through the forms
- **Code:** `3403d0ff`

**Aim:** an admin can rename and delete a publisher series that has no editions.

**Steps:**

1. Open series 227. *Muokkaa*: change the name; the heading follows.
2. *Poista* and confirm: the page is left.
