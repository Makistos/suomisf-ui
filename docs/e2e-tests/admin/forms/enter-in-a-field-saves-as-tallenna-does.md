# Enter in a field saves as Tallenna does

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** `/works/:id`, work form
- **Role:** admin
- **Data:** work 10; saving is answered by the test
- **Checks:** Enter saves
- **Code:** `1e0ca56a`

**Aim:** the form can be saved from the keyboard.

**Steps:**

1. Change a field and press Enter: one save is sent, and its failure is shown.
