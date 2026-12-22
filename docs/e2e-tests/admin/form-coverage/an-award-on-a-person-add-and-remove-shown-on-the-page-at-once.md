# an award on a person: add and remove, shown on the page at once

- **Spec:** `tests/admin/form-coverage.spec.ts`
- **Page:** `/people/:id`, award dialog
- **Role:** admin
- **Data:** person 453 (Paavo Rintala); adds and removes a Kosmoskynä award
- **Checks:** award added and removed (saved, checked in the API); the page shows both changes without a reload
- **Code:** `159d3feb`

**Aim:** an admin can record that a person won an award, and undo it, and sees the result on the page.

**Steps:**

1. SpeedDial › *Palkinnot* › *Lisää palkinto*: give the year 2020, the award Kosmoskynä and the first category, and save: the API has it.
2. Without a reload, the *Palkinnot* tab appears and lists Kosmoskynä 2020.
3. Remove the row and save: no awards, and the tab is gone.
