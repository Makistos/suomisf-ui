# the new publisher page has the site's own background and no accessibility violations

- **Spec:** `tests/admin/publisher-new.spec.ts`
- **Page:** `/publishers/:id`
- **Role:** admin
- **Data:** publisher 387, year 1976
- **Checks:** site background, axe
- **Code:** `d1a4f501`

**Aim:** the page looks like the site and is accessible.

**Steps:**

1. The page's background is the site's own.
2. Scan the printings and the series tab with axe: no violations.
