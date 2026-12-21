# an unknown issue says so; on a phone it fits; no accessibility violations

- **Spec:** `tests/admin/issue-new.spec.ts`
- **Page:** `/issues/:id`
- **Role:** admin
- **Data:** issue 767, and an unknown id
- **Checks:** site background, axe, no sideways scroll on a phone, not-found message
- **Code:** `ee88298e`

**Aim:** the page looks like the site, is accessible, fits a phone and explains a missing issue.

**Steps:**

1. The page's background is the site's own and axe finds no violations.
2. At 390 px wide it does not scroll sideways.
3. Open an unknown id: *Numeroa ei löytynyt*.
