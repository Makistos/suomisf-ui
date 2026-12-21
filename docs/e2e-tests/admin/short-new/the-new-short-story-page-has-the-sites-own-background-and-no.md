# the new short story page has the site's own background and no accessibility violations

- **Spec:** `tests/admin/short-new.spec.ts`
- **Page:** `/shorts/:id`
- **Role:** admin
- **Data:** story 714
- **Checks:** site background, axe
- **Code:** `2fe04765`

**Aim:** the page looks like the site and is accessible.

**Steps:**

1. The page's background is the site's own.
2. Scan the page with axe: no violations.
