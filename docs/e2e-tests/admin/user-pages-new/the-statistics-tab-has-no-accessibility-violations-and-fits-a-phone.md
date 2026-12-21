# the statistics tab has no accessibility violations and fits a phone

- **Spec:** `tests/admin/user-pages-new.spec.ts`
- **Page:** `/users/:id?nakyma=tilastot`
- **Role:** admin
- **Data:** user 2
- **Checks:** axe, no sideways scroll on a phone
- **Code:** `c96f6735`

**Aim:** the statistics are accessible and fit a phone.

**Steps:**

1. Scan the page with axe: no violations.
2. At 390 px wide it does not scroll sideways.
