# an unknown series says so; on a phone both pages fit; no accessibility violations

- **Spec:** `tests/admin/pubseries-new.spec.ts`
- **Page:** `/pubseries/:id`, `/pubseries`
- **Role:** admin
- **Data:** series 180, and an unknown id
- **Checks:** site background, axe, no sideways scroll on a phone, not-found message
- **Code:** `d0d3da8a`

**Aim:** both pages are accessible and fit a phone, and a missing series is explained.

**Steps:**

1. The series page's background is the site's own.
2. Scan both pages with axe: no violations. At 390 px wide neither scrolls sideways.
3. Open an unknown id: *Kustantajan sarjaa ei löytynyt*.
