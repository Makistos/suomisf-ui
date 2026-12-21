# admin links a shop product, fetches its price and saves it

- **Spec:** `tests/admin/pricing.spec.ts`
- **Page:** `/works/:id`, price dialogs
- **Role:** admin
- **Data:** work 10 (Vihreä matka); the shop's answers are made up; saves a link and a price (not removed)
- **Checks:** shop product linked, prices fetched and saved, price listed under the printing
- **Code:** `8c23f7fc`

**Aim:** an admin can bring a book's second-hand price from a shop.

**Steps:**

1. SpeedDial › *Hinnat*: the dialog searches the shop with the work's data. Add the product: *Tuote linkitetty*.
2. *Hae hinnat*: one price. Save: *Tallennettu 1 riviä*.
3. The printing's own *Hinnat* dialog lists the price with its seller.
