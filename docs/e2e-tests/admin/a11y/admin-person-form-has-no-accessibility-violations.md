# admin person form has no accessibility violations

- **Spec:** `tests/admin/a11y.spec.ts`
- **Page:** `/people/:id`, person form
- **Role:** admin
- **Data:** person 368 (Johanna Sinisalo)
- **Checks:** axe in the form dialog
- **Code:** `0834bb9c`

**Aim:** the person form is accessible.

**Steps:**

1. Open person 368 and *Muokkaa* from the SpeedDial.
2. Scan the dialog with axe: no violations.
