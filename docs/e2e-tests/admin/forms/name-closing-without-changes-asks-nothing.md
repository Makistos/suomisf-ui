# ${name}: closing without changes asks nothing

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** seven forms, see Cases
- **Role:** admin
- **Data:** none of its own
- **Checks:** no question when nothing has changed
- **Cases:** work 2952, new work from the menu, printing of work 10, person 368, the first story of the index, awards of work 10, tag 303
- **Code:** `c5ac70ff`

**Aim:** a form that was only looked at closes at once.

**Steps:**

1. Open the form and press Esc: it closes without a question.
