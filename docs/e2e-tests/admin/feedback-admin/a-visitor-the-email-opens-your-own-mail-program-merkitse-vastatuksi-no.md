# a visitor: the email opens your own mail program, Merkitse vastatuksi; no email, no reply; Valmis and back

- **Spec:** `tests/admin/feedback-admin.spec.ts`
- **Page:** `/admin?tyokalu=palaute&viesti=…`
- **Role:** admin
- **Data:** two visitors' messages through the API, with and without an email (not deleted)
- **Checks:** email link, no reply field for a visitor, states by hand
- **Code:** `16460e34`

**Aim:** a visitor is answered from the admin's own mail, and the states follow by hand.

**Steps:**

1. Open the message with an email: the address is a mail link and there is no reply field.
2. *Merkitse vastatuksi*, *Valmis* and *Avaa uudelleen*: the state follows each.
3. The message without an email says so and can't be marked answered.
