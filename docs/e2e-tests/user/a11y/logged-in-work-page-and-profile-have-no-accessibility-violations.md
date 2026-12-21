# logged-in work page and profile have no accessibility violations

- **Spec:** `tests/user/a11y.spec.ts`
- **Page:** `/works/:id`, `/users/:id`
- **Role:** user
- **Data:** work 63; own profile
- **Checks:** axe, whole page, with the signed-in controls
- **Code:** `8cbafae0`

**Aim:** the pages with a user's own controls are accessible.

**Steps:**

1. Open work 63 with the read-status control and scan it with axe: no violations.
2. Open the own profile and scan it: no violations.
