# the new work page has the site's own background and no accessibility violations

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** work 1514
- **Checks:** site background, axe
- **Code:** `d25be6c6`

**Aim:** the page looks like the site and is accessible, also with the tags open.

**Steps:**

1. The page's background is the site's own.
2. Scan the page with axe: no violations. Open the tags and the description and scan again.
