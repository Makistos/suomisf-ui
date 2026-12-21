# Lisää sovitus given the story's own item offers the films based on it; a click previews one

- **Spec:** `tests/admin/adaptation-story.spec.ts`
- **Group:** story page
- **Page:** `/shorts/:id`, new adaptation dialog
- **Role:** admin
- **Data:** story 935; the API's answers are made up
- **Checks:** refused story item offers its films, choosing one, save disabled until a preview, request's content, axe in the dialog
- **Code:** `86ada5aa`

**Aim:** the id of the story leads to its film.

**Steps:**

1. Fetch the story's item: the refusal, one suggestion, and *Tallenna* is disabled.
2. Click the suggestion: its id and preview are shown and the refusal is gone. Nothing is saved.
