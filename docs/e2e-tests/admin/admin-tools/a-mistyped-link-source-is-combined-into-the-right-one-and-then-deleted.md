# a mistyped link source is combined into the right one and then deleted

- **Spec:** `tests/admin/admin-tools.spec.ts`
- **Page:** `/admin?tyokalu=linkkilahteet`
- **Role:** admin
- **Data:** work 21 (work 22 in Firefox); adds two links through the API and restores the work's own
- **Checks:** link sources searched, opened, combined and deleted, confirmation, change log entry, other links untouched
- **Code:** `73157ebd`

**Aim:** an admin can tidy up mistyped link sources over all works.

**Steps:**

1. Add two links, one with a mistyped source, and search them. Open the row: the link and its work are shown.
2. Choose both and combine them under the right name: one source with two links, and the change is in the work's history.
3. Delete the source and confirm: the links are gone and the work's others remain.
