# admin can edit a magazine without a publisher

- **Spec:** `tests/admin/magazine.spec.ts`
- **Page:** `/magazines/:id`, magazine form
- **Role:** admin
- **Data:** creates `E2E_TEST_magazine_edit_…` without a publisher (not deleted)
- **Checks:** edit through the form without a publisher
- **Code:** `77eb7aa4`

**Aim:** a magazine without a publisher can be saved, which once failed on the backend.

**Steps:**

1. Create a magazine without a publisher; its page opens.
2. *Muokkaa*: change the name and save; the heading follows.
