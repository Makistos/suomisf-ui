# an admin create shows up on the /changes audit log

- **Spec:** `tests/admin/changes-audit.spec.ts`
- **Page:** `/works/:id`, work form, API `/api/changes`
- **Role:** admin
- **Data:** creates the work `E2E_TEST_changes_audit_…` (not deleted)
- **Checks:** create a work, change log entry with action and user (API)
- **Code:** `8ffa6540`

**Aim:** what an admin creates is in the change log under their name.

**Steps:**

1. Create a work with a year, type and author in *Uusi teos*: its page opens.
2. The change log's API has the work with the action *Uusi* and the user Test Admin.
