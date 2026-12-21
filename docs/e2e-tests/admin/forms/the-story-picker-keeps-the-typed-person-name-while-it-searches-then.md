# the story picker keeps the typed person name while it searches, then shows the chosen one

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** `/works/:id`, story picker
- **Role:** admin
- **Data:** work 50; nothing is saved
- **Checks:** typed name kept while searching, chosen person shown
- **Code:** `ab9a67c4`

**Aim:** the person's name doesn't vanish while the picker searches (#104).

**Steps:**

1. Type "Sinis": the text is still there when the names come. Choose the first: the field has the name and the story list can be used.
