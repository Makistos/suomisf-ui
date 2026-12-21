# admin adds a work to an omnibus with an explanation, then removes it

- **Spec:** `tests/admin/omnibus.spec.ts`
- **Page:** `/works/:id`, omnibus dialog
- **Role:** admin
- **Data:** work 11 (Diminthras); adds and removes a contained work
- **Checks:** person search loads their works, work with an explanation saved, removed
- **Code:** `332d16e5`

**Aim:** an admin can say which works an omnibus contains.

**Steps:**

1. Open work 11, which contains nothing, and SpeedDial › *Muokkaa kokoomateosta*.
2. Choose Waltari, then one of the works; add it, write an explanation and save.
3. The page lists the work with the explanation.
4. Open the dialog again: it has the work. Remove it and save: the page's list is gone.
