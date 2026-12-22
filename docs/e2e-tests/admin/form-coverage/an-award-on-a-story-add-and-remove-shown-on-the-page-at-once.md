# an award on a story: add and remove, shown on the page at once

- **Spec:** `tests/admin/form-coverage.spec.ts`
- **Page:** `/shorts/:id`, award dialog
- **Role:** admin
- **Data:** story 1500 (Shoredanin kellot); adds and removes a Nova-novellikilpailu award
- **Checks:** award added and removed (saved, checked in the API); the page shows both changes without a reload
- **Code:** `f7102bd6`

**Aim:** an admin can record that a story won an award, and undo it, and sees the result on the page.

**Steps:**

1. SpeedDial › *Palkinnot* › *Lisää palkinto*: give the year 2020, the award Nova-novellikilpailu and the first category, and save: the API has it.
2. Without a reload, the page's *Palkinnot* fact shows Nova-novellikilpailu 2020.
3. Remove the row and save: no awards, and the fact is gone.
