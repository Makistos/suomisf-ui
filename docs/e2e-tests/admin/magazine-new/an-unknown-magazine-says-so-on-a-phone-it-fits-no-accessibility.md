# an unknown magazine says so; on a phone it fits; no accessibility violations

- **Spec:** `tests/admin/magazine-new.spec.ts`
- **Page:** `/magazines/:id`
- **Role:** admin
- **Data:** magazine 47, and an unknown id
- **Checks:** site background, axe, no sideways scroll on a phone, not-found message
- **Code:** `a487e363`

**Aim:** the page looks like the site, is accessible, fits a phone and explains a missing magazine.

**Steps:**

1. The page's background is the site's own and axe finds no violations.
2. At 390 px wide it does not scroll sideways.
3. Open an unknown id: *Lehteä ei löytynyt*.
