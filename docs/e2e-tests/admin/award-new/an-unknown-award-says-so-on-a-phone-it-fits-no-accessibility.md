# an unknown award says so; on a phone it fits; no accessibility violations

- **Spec:** `tests/admin/award-new.spec.ts`
- **Page:** `/awards/:id`
- **Role:** admin
- **Data:** award 2 (Hugo), and an unknown id
- **Checks:** site background, axe, no sideways scroll on a phone, not-found message
- **Code:** `14b1f3df`

**Aim:** the page looks like the site, is accessible, fits a phone and explains a missing award.

**Steps:**

1. The page's background is the site's own and axe finds no violations.
2. At 390 px wide it does not scroll sideways.
3. Open an unknown id: *Palkintoa ei löytynyt*.
