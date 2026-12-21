# a too short message and no kind are caught before sending

- **Spec:** `tests/anon/feedback.spec.ts`
- **Page:** `/bookindex`, feedback dialog
- **Role:** visitor
- **Data:** none of its own
- **Checks:** subject and length required, no request sent, bot trap out of reach and not autofilled
- **Code:** `b07acb74`

**Aim:** an incomplete message is stopped in the form, and the bot trap never catches a person.

**Steps:**

1. Write "Lyhyt" without a subject and send: *Valitse aihe.* and *Kirjoita vähintään 10 merkkiä.* are shown and nothing is sent.
2. The trap field can't be reached with Tab, has no name an autofill would fill and tells password managers to leave it alone.
