# a line changed by someone else: 409, the message, and the list read again

- **Spec:** `tests/admin/adaptation-edit.spec.ts`
- **Page:** `/works/:id`, adaptations dialog
- **Role:** admin
- **Data:** work 5332; the API's conflict is made up
- **Checks:** conflict message, list read again
- **Code:** `c16d81e2`

**Aim:** two admins don't overwrite each other's changes.

**Steps:**

1. Save when the API says the adaptation has changed: the dialog says so and reads the list again.
