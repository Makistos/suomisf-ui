# skipping every tag still marks the work imported

- **Spec:** `tests/admin/kirjasampo-import.spec.ts`
- **Page:** `/works/:id`, Kirjasampo import dialog
- **Role:** admin
- **Data:** work 6 (Mammutin metsästäjät); Kirjasampo's answer is made up
- **Checks:** all tags skipped for good, work marked imported
- **Code:** `e4305fe6`

**Aim:** a work is done even when none of its tags are wanted.

**Steps:**

1. Fetch two tags and turn on *Ohita aina* for both.
2. *Merkitse tuoduksi*: the request skips both and the import date moves on.
