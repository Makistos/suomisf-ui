# the new person page has no accessibility violations

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id`
- **Role:** admin
- **Data:** person 2435
- **Checks:** axe
- **Code:** `27f4bf8e`

**Aim:** the page is accessible, also with the description open.

**Steps:**

1. Scan the page with axe: no violations. Open the description and scan again.
