# admin can create, edit and delete a work

- **Spec:** `tests/admin/work.spec.ts`
- **Page:** `/works/:id`, work form
- **Role:** admin
- **Data:** creates `E2E_TEST_work_…` and deletes it
- **Checks:** create, edit and delete through the forms, messages
- **Code:** `497408e1`

**Aim:** an admin can manage a work from start to end.

**Steps:**

1. On work 1 choose *Uusi teos*, give title, year, type and an author with a role and save: *Teos lisätty* and the new work's page.
2. *Muokkaa*: change the title; the heading follows.
3. *Poista* and confirm: *Teos poistettu* and the work is gone from the page.
