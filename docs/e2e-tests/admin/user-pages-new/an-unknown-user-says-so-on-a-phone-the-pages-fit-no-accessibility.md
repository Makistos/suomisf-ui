# an unknown user says so; on a phone the pages fit; no accessibility violations

- **Spec:** `tests/admin/user-pages-new.spec.ts`
- **Page:** `/users/:id`, `/users`
- **Role:** admin
- **Data:** user 2, and an unknown id
- **Checks:** site background, axe, no sideways scroll on a phone, not-found message
- **Code:** `62fc2033`

**Aim:** both pages are accessible and fit a phone, and a missing user is explained.

**Steps:**

1. The profile's background is the site's own.
2. Scan both pages with axe: no violations. At 390 px wide neither scrolls sideways.
3. Open an unknown id: *Käyttäjää ei löytynyt*.
