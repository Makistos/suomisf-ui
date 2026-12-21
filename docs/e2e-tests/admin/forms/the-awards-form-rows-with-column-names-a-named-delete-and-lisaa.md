# the awards form: rows with column names, a named delete and Lisää palkinto under them

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** `/works/:id`, award dialog
- **Role:** admin
- **Data:** work 10; nothing is saved
- **Checks:** record in the title, column names, named delete button
- **Code:** `ac2bfc8b`

**Aim:** the award form's rows are clear.

**Steps:**

1. Add a row: the columns are named, the year has its label and the row its own delete button.
