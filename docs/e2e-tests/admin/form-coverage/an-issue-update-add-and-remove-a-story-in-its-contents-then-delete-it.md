# an issue: update, add and remove a story in its contents, then delete it

- **Spec:** `tests/admin/form-coverage.spec.ts`
- **Page:** `/magazines/:id`, `/issues/:id`, magazine and issue forms, contents editor
- **Role:** admin
- **Data:** creates `E2E_TEST_issue_magazine_…` and an issue, and deletes them
- **Checks:** create a magazine and an issue, edit the issue, story added to the contents and removed, delete with a confirmation, checked in the API
- **Code:** `df9bfff1`

**Aim:** an admin can manage an issue and its contents from start to end.

**Steps:**

1. Create a magazine and an issue through the forms and open the issue.
2. *Muokkaa*: give the issue a title.
3. *Artikkelit ja novellit*: add a story by Waltari and save. Open again, remove it and save.
4. *Poista numero* and confirm. Each step is in the API.
