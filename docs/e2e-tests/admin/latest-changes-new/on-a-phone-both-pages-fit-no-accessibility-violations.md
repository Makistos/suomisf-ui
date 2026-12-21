# on a phone both pages fit; no accessibility violations

- **Spec:** `tests/admin/latest-changes-new.spec.ts`
- **Page:** `/changes`, `/latest?tyyppi=painokset`
- **Role:** admin
- **Data:** none of its own
- **Checks:** axe, no sideways scroll on a phone
- **Code:** `8842e4dd`

**Aim:** both pages are accessible and fit a phone.

**Steps:**

1. Scan both pages with axe: no violations.
2. At 390 px wide neither scrolls sideways.
