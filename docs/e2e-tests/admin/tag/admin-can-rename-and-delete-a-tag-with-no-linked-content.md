# admin can rename and delete a tag with no linked content

- **Spec:** `tests/admin/tag.spec.ts`
- **Page:** `/tags/:id`, tag form
- **Role:** admin
- **Data:** creates `E2E_TEST_new_…` through the API and deletes it
- **Checks:** edit and delete through the forms
- **Code:** `b9cb6714`

**Aim:** an admin can rename and delete a tag that has no content.

**Steps:**

1. Create a tag through the API and open its page.
2. *Muokkaa*: change the name; the heading follows.
3. *Poista*: the page is left, without a question because nothing uses the tag.
