# random incomplete works lack the chosen data

- **Spec:** `tests/admin/admin-tools.spec.ts`
- **Page:** `/admin?tyokalu=keskeneraiset`
- **Role:** admin
- **Data:** none of its own
- **Checks:** random incomplete works, results checked in the API
- **Code:** `951ea72d`

**Aim:** the tool finds works that lack the chosen data.

**Steps:**

1. Tick *Kuvaus* and fetch: ten works and the total.
2. The first three have no description in the API.
