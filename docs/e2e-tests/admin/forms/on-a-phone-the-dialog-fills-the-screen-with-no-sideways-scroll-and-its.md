# on a phone the dialog fills the screen with no sideways scroll, and its buttons are in view

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** `/works/:id`, work form
- **Role:** admin
- **Data:** work 10; nothing is saved
- **Checks:** form fills a phone's screen, no sideways scroll on a phone, buttons in view
- **Code:** `7c579f47`

**Aim:** the form can be used on a phone.

**Steps:**

1. At 390 px wide the dialog is as wide as the screen and its content fits; both buttons are in view and the line of unsaved fields is hidden.
