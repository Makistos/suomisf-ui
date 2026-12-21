# a signed-in user gets their email filled in and the Omat viestit hint

- **Spec:** `tests/user/feedback.spec.ts`
- **Page:** `/bookindex`, feedback dialog
- **Role:** user
- **Data:** Test User's e-mail; sends a message
- **Checks:** e-mail filled in, hint about Omat viestit, thank-you message
- **Code:** `d67ad3ce`

**Aim:** a signed-in user doesn't type their address and knows where the reply comes.

**Steps:**

1. Open the feedback dialog: the account's e-mail is filled in and the hint names *Omat viestit*.
2. Choose a subject, write a message and send: the thank-you text says the reply comes to *Omat viestit*.
