# a Kirjasampo page without tags can be marked imported

- **Spec:** `tests/admin/kirjasampo-import.spec.ts`
- **Page:** `/works/:id`, Kirjasampo import dialog
- **Role:** admin
- **Data:** work 56 (Hyvästi, Robinson Crusoe); Kirjasampo's empty answer is made up
- **Checks:** no tags message, work marked imported
- **Code:** `a59447f0`

**Aim:** a work without tags in Kirjasampo can be marked done.

**Steps:**

1. Fetch: *Ei asiasanoja löydetty.* and nothing to save.
2. *Merkitse tuoduksi*: the request is empty, and the page shows the import date.
