# admin tools: the dial opens the edit form with the similar-tag editor, and the merge dialog

- **Spec:** `tests/admin/tag-new.spec.ts`
- **Page:** `/tags/:id`, tag form, merge dialog
- **Role:** admin
- **Data:** tag 303 (kyberpunk); nothing is saved
- **Checks:** forms open from the SpeedDial
- **Code:** `c3367399`

**Aim:** an admin gets to edit and merge the tag.

**Steps:**

1. *Muokkaa* opens the form, which has the similar tags.
2. *Yhdistä* opens the merge dialog with its search field.
