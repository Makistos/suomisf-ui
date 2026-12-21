# Poista henkilötiedot removes the email and pictures; Poista viesti removes the message

- **Spec:** `tests/admin/feedback-admin.spec.ts`
- **Page:** `/admin?tyokalu=palaute&viesti=…`
- **Role:** admin
- **Data:** a visitor's message with an email and a picture, through the API; deleted
- **Checks:** picture loads, personal data removed, message deleted, confirmation
- **Code:** `0b2cf015`

**Aim:** an admin can remove a sender's data and the whole message.

**Steps:**

1. Open the message: its picture loads from the image server.
2. *Poista henkilötiedot* and confirm: the email and the picture are gone, and the page says so.
3. *Poista viesti* and confirm: the message is gone from the list and the URL.
