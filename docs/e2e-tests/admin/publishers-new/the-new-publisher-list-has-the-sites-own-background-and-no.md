# the new publisher list has the site's own background and no accessibility violations

- **Spec:** `tests/admin/publishers-new.spec.ts`
- **Page:** `/publishers?nimi=ws`
- **Role:** admin
- **Data:** none of its own
- **Checks:** site background, axe
- **Code:** `d66e89d0`

**Aim:** the page looks like the site and is accessible.

**Steps:**

1. The page's background is the site's own.
2. Scan the page with axe: no violations.
