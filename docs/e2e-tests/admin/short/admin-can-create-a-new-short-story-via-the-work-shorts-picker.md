# admin can create a new short story via the work shorts picker

- **Spec:** `tests/admin/short.spec.ts`
- **Page:** `/works/:id`, story picker, story form
- **Role:** admin
- **Data:** work 2; creates the story `E2E_TEST_short_…` (not deleted)
- **Checks:** create a story from the picker, story attached to the work (checked in the API)
- **Code:** `85c0b465`

**Aim:** an admin can add a new story straight to a collection.

**Steps:**

1. On work 2 choose *Muokkaa novelleja* › *Uusi*.
2. Give the title, type and an author with a role and save: the story is in the picker's list.
3. Save the picker: the API lists the story in the work.
