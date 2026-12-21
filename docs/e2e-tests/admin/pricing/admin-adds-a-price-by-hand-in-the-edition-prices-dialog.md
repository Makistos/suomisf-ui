# admin adds a price by hand in the edition prices dialog

- **Spec:** `tests/admin/pricing.spec.ts`
- **Page:** `/works/:id`, printing's price dialog
- **Role:** admin
- **Data:** work 10; saves a price (not removed)
- **Checks:** price added by hand
- **Code:** `0b7b75c2`

**Aim:** an admin can write in a price without a shop's link.

**Steps:**

1. Printing's row menu › *Hinnat* › *Lisää hinta*.
2. Choose the source, the product number, the condition K4 and the price 7, and save: *Hinta tallennettu* and the row is listed.
