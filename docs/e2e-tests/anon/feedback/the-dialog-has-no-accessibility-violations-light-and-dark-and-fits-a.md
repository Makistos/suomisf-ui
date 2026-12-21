# the dialog has no accessibility violations, light and dark, and fits a phone

- **Spec:** `tests/anon/feedback.spec.ts`
- **Page:** `/works/:id`, feedback dialog
- **Role:** visitor
- **Data:** work 3984
- **Checks:** axe light and dark, full width on a phone
- **Code:** `712084e1`

**Aim:** the dialog is accessible in both colour schemes and usable on a phone.

**Steps:**

1. Open the dialog and scan it with axe, in light and in dark: no violations.
2. At 390 px wide the dialog fills the width.
