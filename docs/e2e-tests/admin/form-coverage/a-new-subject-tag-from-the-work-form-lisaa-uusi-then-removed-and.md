# a new subject tag from the work form (Lisää uusi), then removed and deleted

- **Spec:** `tests/admin/form-coverage.spec.ts`
- **Page:** `/works/:id`, work form
- **Role:** admin
- **Data:** work 14; creates the tag `e2e_test_tag_…` and deletes it
- **Checks:** new tag made in the tag field, saved and removed, checked in the API
- **Code:** `63d8efb4`

**Aim:** an admin can create a tag while editing a work.

**Steps:**

1. *Muokkaa*: type a new name in the tags and choose *Lisää uusi*. Save: the work has the tag.
2. Remove it in the form and save: the work no longer has it. Delete the tag through the API.
