# the stories in one printing: add and remove, saved

- **Spec:** `tests/admin/form-coverage.spec.ts`
- **Page:** `/works/:id`, printing's story picker
- **Role:** admin
- **Data:** work 319's first printing; restored
- **Checks:** story added to a printing and removed, checked in the API
- **Code:** `ad55ba6c`

**Aim:** an admin can say which stories a single printing has.

**Steps:**

1. Row menu › *Novellit ja artikkelit*: add a story by Waltari and save: one more in the API.
2. Open again, remove the last one and save: it is gone.
