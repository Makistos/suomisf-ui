# the new tag list has the site's own background and no accessibility violations

- **Spec:** `tests/admin/tags-new.spec.ts`
- **Page:** `/tags?ryhma=aiheet`
- **Role:** admin
- **Data:** none of its own
- **Checks:** site background, axe
- **Code:** `504e5f38`

**Aim:** the page looks like the site and is accessible.

**Steps:**

1. The page's background is the site's own.
2. Scan the page with axe: no violations.
