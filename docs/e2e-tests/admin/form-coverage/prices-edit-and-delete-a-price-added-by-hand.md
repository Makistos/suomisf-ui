# prices: edit and delete a price added by hand

- **Spec:** `tests/admin/form-coverage.spec.ts`
- **Page:** `/works/:id?ryhmittely=kaikki`, printing's price dialog
- **Role:** admin
- **Data:** work 7; saves a price and deletes it
- **Checks:** price added by hand, edited and deleted, one confirmation
- **Code:** `7b7174db`

**Aim:** an admin can correct and delete a price written by hand.

**Steps:**

1. Row menu › *Hinnat*: add a price of 7 in the condition K4.
2. *Muokkaa hintaa*: change it to 9. *Poista hinta*: one question; confirm and the row is gone.
