# over the send limit the reason shows and the text stays

- **Spec:** `tests/anon/feedback.spec.ts`
- **Page:** `/bookindex`, feedback dialog
- **Role:** visitor
- **Data:** the server's answer (429) is made up
- **Checks:** send limit message, text kept
- **Code:** `8e14af6e`

**Aim:** a sender over the limit sees why and keeps their text.

**Steps:**

1. Write a message and send; the test answers with the send-limit error.
2. The alert gives the reason and the message is still in the field.
