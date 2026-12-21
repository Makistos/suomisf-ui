# admin work page and its edit dialogs have no accessibility violations

- **Spec:** `tests/admin/a11y.spec.ts`
- **Page:** `/works/:id`, work and printing forms
- **Role:** admin
- **Data:** work 63
- **Checks:** axe on the page with admin controls and in the form dialogs
- **Code:** `7fdfb2ce`

**Aim:** the work page's admin controls and forms are accessible.

**Steps:**

1. Open work 63 and scan the whole page with axe: no violations.
2. Open *Muokkaa* and *Uusi painos* from the SpeedDial in turn and scan each dialog: no violations. Esc closes it.
