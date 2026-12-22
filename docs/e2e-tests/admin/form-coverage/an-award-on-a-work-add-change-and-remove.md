# an award on a work: add, change and remove

- **Spec:** `tests/admin/form-coverage.spec.ts`
- **Page:** `/works/:id`, award dialog
- **Role:** admin
- **Data:** work 13; adds and removes a Hugo award
- **Checks:** award added, changed and removed (saved, checked in the API)
- **Code:** `3c4ddc03`

**Aim:** an admin can record that a work won an award, correct it and undo it.

**Steps:**

1. SpeedDial › *Palkinnot* › *Lisää palkinto*: give the year 2020, the award Hugo and a category, and save: the API has 2020 Hugo.
2. Open the dialog again, change the year to 2021 and save: the API has 2021, not 2020.
3. Remove the row and save: no awards.
