# on a phone the page fits; no accessibility violations

- **Spec:** `tests/admin/faq-new.spec.ts`
- **Page:** `/faq`
- **Role:** admin
- **Data:** none of its own
- **Checks:** axe, no sideways scroll on a phone
- **Code:** `60fbbb19`

**Aim:** the page is accessible and fits a phone.

**Steps:**

1. Scan the page with axe: no violations.
2. At 390 px wide it does not scroll sideways.
