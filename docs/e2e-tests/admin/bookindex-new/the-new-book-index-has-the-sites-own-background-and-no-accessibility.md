# the new book index has the site's own background and no accessibility violations

- **Spec:** `tests/admin/bookindex-new.spec.ts`
- **Page:** `/bookindex?tekija=…`
- **Role:** admin
- **Data:** Le Guin
- **Checks:** site background, axe
- **Code:** `aafabfd3`

**Aim:** the page looks like the site and is accessible.

**Steps:**

1. The page's background is the site's own.
2. Scan the page with axe: no violations.
