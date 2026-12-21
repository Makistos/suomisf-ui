# the omnibus picker: named fields; a changed explanation counts as unsaved

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** `/works/:id`, omnibus dialog
- **Role:** admin
- **Data:** work 11; nothing is saved
- **Checks:** labels, no question when nothing has changed
- **Code:** `182acaaf`

**Aim:** the omnibus dialog's fields are named and it closes without a question.

**Steps:**

1. Open the dialog: the fields are *Henkilö* and *Teos*. Esc closes it. (The title also promises a changed explanation; the test doesn't try it.)
