# admin creates a domestic award and renames it

- **Spec:** `tests/admin/award-admin.spec.ts`
- **Page:** `/awards`, `/awards/:id`, award form
- **Role:** admin
- **Data:** creates the award `E2E_TEST_award_…` (not deleted)
- **Checks:** create and edit through the forms, place in the domestic list
- **Code:** `30c87c98`

**Aim:** an admin can add a domestic award and rename it.

**Steps:**

1. *Lisää palkinto*: give a name, tick *Kotimainen* and save: the award is listed before the foreign ones.
2. Open it, *Muokkaa*: change the name; the heading follows.
