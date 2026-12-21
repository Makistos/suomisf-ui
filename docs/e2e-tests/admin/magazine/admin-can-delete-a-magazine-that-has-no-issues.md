# admin can delete a magazine that has no issues

- **Spec:** `tests/admin/magazine.spec.ts`
- **Page:** `/magazines/:id`, magazine form
- **Role:** admin
- **Data:** creates `E2E_TEST_magazine_…` and deletes it
- **Checks:** delete with a confirmation, message
- **Code:** `fdbaa607`

**Aim:** an admin can delete a magazine that has no issues.

**Steps:**

1. Create a magazine; its page opens.
2. *Poista* and confirm: the page is left and *Lehti poistettu* is shown.
