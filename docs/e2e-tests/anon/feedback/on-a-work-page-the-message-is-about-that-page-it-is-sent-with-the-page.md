# on a work page the message is about that page; it is sent with the page

- **Spec:** `tests/anon/feedback.spec.ts`
- **Page:** `/works/:id`, feedback dialog
- **Role:** visitor
- **Data:** work 3984 (Pimeyden vasen käsi); sends a message
- **Checks:** page box ticked by default, preselected subject, request body, thank-you message
- **Code:** `6a96f517`

**Aim:** feedback sent from a data page tells the admins which page it is about.

**Steps:**

1. Open work 3984 and the feedback dialog: *Koskee tätä sivua: Pimeyden vasen käsi* is ticked and *Virhe tai puute tiedoissa* is chosen.
2. Write a message and an e-mail address and send.
3. The request has the kind, the page's kind, id, address and title, and an empty bot trap.
4. The thank-you message is shown and the dialog closes.
