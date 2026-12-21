# ${name}: no accessibility violations in the dialog

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** four forms, see Cases
- **Role:** admin
- **Data:** none of its own
- **Checks:** axe in the form dialog
- **Cases:** printing of work 10, person 368, the first story of the index, tag 303
- **Code:** `a5a68fb6`

**Aim:** the forms are accessible.

**Steps:**

1. Open the form and scan the dialog with axe: no violations.
