# an omnibus: reorder and change an explanation, saved

- **Spec:** `tests/admin/form-coverage.spec.ts`
- **Page:** `/works/:id`, omnibus dialog
- **Role:** admin
- **Data:** work 12; emptied afterwards
- **Checks:** contained works added, reordered, explanation changed, checked in the API
- **Code:** `d86da07f`

**Aim:** an admin can put an omnibus' works in order and correct their explanations.

**Steps:**

1. *Muokkaa kokoomateosta*: add two works by Waltari, one with an explanation, and save.
2. Open again: change the explanation, move the second work first and save: the API has both changes.
