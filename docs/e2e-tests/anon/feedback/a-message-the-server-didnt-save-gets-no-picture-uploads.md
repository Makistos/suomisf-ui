# a message the server didn't save gets no picture uploads

- **Spec:** `tests/anon/feedback.spec.ts`
- **Page:** `/bookindex`, feedback dialog
- **Role:** visitor
- **Data:** the server's answer (id 0, no upload token) is made up
- **Checks:** no uploads after an unsaved message
- **Code:** `cade1247`

**Aim:** pictures aren't sent for a message the server dropped.

**Steps:**

1. Write a message, add a picture and send; the test answers that nothing was saved.
2. The dialog closes and no upload was made.
