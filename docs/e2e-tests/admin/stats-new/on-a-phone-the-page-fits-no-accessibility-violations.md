# on a phone the page fits; no accessibility violations

- **Spec:** `tests/admin/stats-new.spec.ts`
- **Page:** `/stats`
- **Role:** admin
- **Data:** none of its own
- **Checks:** site background, axe, no sideways scroll on a phone
- **Code:** `f6570dd0`

**Aim:** the page looks like the site, is accessible and fits a phone.

**Steps:**

1. The page's background is the site's own.
2. Scan the page with axe: no violations.
3. At 390 px wide it does not scroll sideways.
