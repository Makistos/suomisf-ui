# an award row: change an existing row and save it

- **Spec:** `tests/admin/form-coverage.spec.ts`
- **Page:** `/works/:id`, award dialog
- **Role:** admin
- **Data:** work 13; adds and removes a Hugo award
- **Checks:** award added, edited and removed, checked in the API
- **Code:** `c3ad2eb5`

**Aim:** an admin can correct an award already saved.

**Steps:**

1. Add a Hugo award of 2020 and save.
2. Open the dialog again, change the year to 2021 and save: the API has 2021, not 2020.
3. Remove the row and save: no awards.
