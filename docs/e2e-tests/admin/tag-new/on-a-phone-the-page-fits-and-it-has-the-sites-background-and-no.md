# on a phone the page fits, and it has the site's background and no accessibility violations

- **Spec:** `tests/admin/tag-new.spec.ts`
- **Page:** `/tags/:id`
- **Role:** admin
- **Data:** tag 303 (kyberpunk)
- **Checks:** site background, axe, no sideways scroll on a phone
- **Code:** `4b454e72`

**Aim:** the page looks like the site, is accessible and fits a phone.

**Steps:**

1. The page's background is the site's own and axe finds no violations.
2. At 390 px wide it does not scroll sideways.
