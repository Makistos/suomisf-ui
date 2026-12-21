# the new front page has the site's own background and no accessibility violations

- **Spec:** `tests/admin/front-new.spec.ts`
- **Page:** `/`
- **Role:** admin
- **Data:** none of its own
- **Checks:** site background, axe
- **Code:** `df2bdcfa`

**Aim:** the page looks like the site and is accessible.

**Steps:**

1. The page's background is the site's own.
2. Scan the page with axe: no violations.
