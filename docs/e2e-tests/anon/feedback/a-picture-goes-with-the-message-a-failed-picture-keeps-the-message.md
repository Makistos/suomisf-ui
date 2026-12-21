# a picture goes with the message; a failed picture keeps the message sent and names the picture

- **Spec:** `tests/anon/feedback.spec.ts`
- **Page:** `/bookindex`, feedback dialog
- **Role:** visitor
- **Data:** sends a message with a picture; the second upload is made to fail
- **Checks:** picture preview and removal, uploads in order, failed upload named
- **Code:** `e78c0a7d`

**Aim:** a failed picture doesn't lose the message, and the sender learns which picture failed.

**Steps:**

1. Choose *Bugi sivustossa*, write a message and add two pictures: a preview is shown.
2. Remove the second picture and add `rikki.png`, whose upload the test answers with an error.
3. Send: the message says it was sent but `rikki.png` was not, with the server's reason. The dialog closes and two uploads were made.
