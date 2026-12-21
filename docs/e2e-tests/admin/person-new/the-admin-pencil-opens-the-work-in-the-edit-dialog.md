# the admin pencil opens the work in the edit dialog

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id`, work form
- **Role:** admin
- **Data:** person 2435; nothing is saved
- **Checks:** work form opens from its row
- **Code:** `9d818c3f`

**Aim:** an admin can edit a book from its author's page.

**Steps:**

1. Click the pencil of *Maameren velho*: the form opens with its name. Esc closes it.
