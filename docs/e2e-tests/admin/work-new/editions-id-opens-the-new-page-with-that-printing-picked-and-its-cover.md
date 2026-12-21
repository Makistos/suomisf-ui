# /editions/:id opens the new page with that printing picked and its cover in the header

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/editions/:id`
- **Role:** admin
- **Data:** printing 10208 (Tolkien, 4th printing, 1988)
- **Checks:** printing marked and in view, its cover in the header
- **Code:** `53254ba4`

**Aim:** a printing's address opens its work at that printing.

**Steps:**

1. Open the address: the header has the printing's cover and says so, and its row is marked and in view.
