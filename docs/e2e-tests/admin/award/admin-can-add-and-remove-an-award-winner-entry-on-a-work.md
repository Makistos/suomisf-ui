# admin can add and remove an award-winner entry on a work

- **Spec:** `tests/admin/award.spec.ts`
- **Page:** `/works/:id`, award dialog
- **Role:** admin
- **Data:** work 3; adds and removes a Hugo award of 2020
- **Checks:** award added to a work and removed (saved, checked in the API)
- **Code:** `1f2d68a6`

**Aim:** an admin can record that a work won an award, and undo it.

**Steps:**

1. SpeedDial › *Palkinnot* › *Lisää palkinto*: give the year 2020, the award Hugo and a category, and save.
2. The API lists the award for the work.
3. Open the dialog again, remove the last row and save: the API no longer lists it.
