# phone: the open card fits the screen

- **Spec:** `tests/admin/adaptation-edit.spec.ts`
- **Page:** `/works/:id`, adaptations dialog
- **Role:** admin
- **Data:** work 5332; the API's answers are made up
- **Checks:** no sideways scroll on a phone
- **Code:** `d5e125d2`

**Aim:** the form fits a phone.

**Steps:**

1. At 390 px wide open a card: its content is no wider than the dialog.
