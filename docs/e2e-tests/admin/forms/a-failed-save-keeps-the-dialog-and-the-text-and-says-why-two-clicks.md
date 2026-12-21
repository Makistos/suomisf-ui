# a failed save keeps the dialog and the text and says why; two clicks send one save; saving again works

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** `/works/:id`, work form
- **Role:** admin
- **Data:** work 10; saving is answered by the test
- **Checks:** failed save keeps the form, one save for two clicks, saving again, message
- **Code:** `3ca701ea`

**Aim:** a failed save loses nothing and is explained.

**Steps:**

1. Save with a slow, failing answer and click twice: the buttons are disabled and one request is sent.
2. The reason is shown and focused, and the text is still there.
3. Save again: the form closes and *Tallennettu* is shown.
