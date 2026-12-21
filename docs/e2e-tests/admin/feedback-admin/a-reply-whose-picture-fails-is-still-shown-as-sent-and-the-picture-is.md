# a reply whose picture fails is still shown as sent, and the picture is named

- **Spec:** `tests/admin/feedback-admin.spec.ts`
- **Page:** `/admin?tyokalu=palaute&viesti=…`
- **Role:** admin
- **Data:** a message from Test User through the API; the picture's failure is made up
- **Checks:** reply sent although its picture fails, message names the picture
- **Code:** `7d9a0f52`

**Aim:** a failed picture doesn't hide that the reply was sent.

**Steps:**

1. Make picture uploads fail, and send a reply with one.
2. The alert names the picture; the reply is shown, the field is empty and the state is *Vastattu*.
