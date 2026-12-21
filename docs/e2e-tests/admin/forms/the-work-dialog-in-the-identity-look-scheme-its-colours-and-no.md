# the work dialog in the identity look, ${scheme}: its colours, and no accessibility violations

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** `/works/:id`, work form
- **Role:** admin
- **Data:** work 10; nothing is saved
- **Checks:** site's colours and font, axe in the form dialog
- **Cases:** light, dark
- **Code:** `6d01d030`

**Aim:** the form looks like the site and is accessible in both colour schemes.

**Steps:**

1. Open the form: its background and title font are the site's.
2. Change a field and scan the dialog with axe: no violations.
