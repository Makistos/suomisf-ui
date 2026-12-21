# the new non-fiction page has the site's own background and no accessibility violations

- **Spec:** `tests/admin/nonfiction-new.spec.ts`
- **Page:** `/nonfiction?tilastot=1`
- **Role:** admin
- **Data:** none of its own
- **Checks:** site background, axe
- **Code:** `0b47d07a`

**Aim:** the page looks like the site and is accessible with the statistics open.

**Steps:**

1. The page's background is the site's own.
2. Scan the page with axe: no violations.
