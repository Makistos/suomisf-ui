# admin can edit and delete a publisher with no linked content

- **Spec:** `tests/admin/publisher.spec.ts`
- **Page:** `/publishers/:id`, publisher form
- **Role:** admin
- **Data:** creates `E2E_TEST_new_…` through the API and deletes it
- **Checks:** edit and delete through the forms
- **Code:** `9f989cd8`

**Aim:** an admin can rename and delete a publisher that has no content.

**Steps:**

1. Create a publisher through the API and open its page.
2. *Muokkaa*: change the name; the heading follows.
3. *Poista* and confirm: the page is left and the API says the publisher doesn't exist.
