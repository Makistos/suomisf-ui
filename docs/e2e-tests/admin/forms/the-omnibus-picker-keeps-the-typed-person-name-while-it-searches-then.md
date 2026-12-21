# the omnibus picker keeps the typed person name while it searches, then shows the chosen one

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** `/works/:id`, omnibus dialog
- **Role:** admin
- **Data:** work 11; nothing is saved
- **Checks:** typed name kept while searching, chosen person shown
- **Code:** `d33a7e32`

**Aim:** the person's name doesn't vanish in the omnibus dialog either.

**Steps:**

1. Type "Sinis": the text is still there when the names come. Choose the first: the field has the name.
