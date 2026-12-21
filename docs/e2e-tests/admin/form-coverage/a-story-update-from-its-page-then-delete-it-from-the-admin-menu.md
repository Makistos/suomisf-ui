# a story: update from its page, then delete it from the admin menu

- **Spec:** `tests/admin/form-coverage.spec.ts`
- **Page:** `/shorts/:id`, story form
- **Role:** admin
- **Data:** creates the story `E2E_TEST_story_…` through the API and deletes it
- **Checks:** edit and delete through the forms, confirmation, checked in the API
- **Code:** `cd146aa9`

**Aim:** an admin can change and delete a story on its page.

**Steps:**

1. *Muokkaa*: give an original title and save: the API has it.
2. *Poista* and confirm: the API no longer has the story.
