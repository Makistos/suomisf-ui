# on a phone the page fits; no accessibility violations

- **Spec:** `tests/admin/search-new.spec.ts`
- **Page:** `/search`
- **Role:** admin
- **Data:** search "aikakone"
- **Checks:** axe, no sideways scroll on a phone
- **Code:** `66fbb133`

**Aim:** the page is accessible and fits a phone.

**Steps:**

1. Scan the results with axe: no violations.
2. At 390 px wide the page does not scroll sideways.
