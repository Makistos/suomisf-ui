# the awards form (TanStack Form) also keeps its dialog when the save fails

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** `/works/:id`, award dialog
- **Role:** admin
- **Data:** work 10; saving is answered by the test
- **Checks:** failed save keeps the form
- **Code:** `cb51afdb`

**Aim:** the award form also keeps its dialog when saving fails.

**Steps:**

1. Save with a failing answer: the reason is in the dialog, which stays open.
