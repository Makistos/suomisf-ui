# a reply with a picture to a signed-in sender sets Vastattu and reaches the user

- **Spec:** `tests/admin/feedback-admin.spec.ts`
- **Page:** `/admin?tyokalu=palaute&viesti=…`
- **Role:** admin
- **Data:** a message from Test User through the API (not deleted)
- **Checks:** reply with a picture, state *Vastattu*, reply reaches the user (API)
- **Code:** `c960a046`

**Aim:** an admin can answer a signed-in user.

**Steps:**

1. Open the message: it names Test User. Write a reply, add a picture and send.
2. The state is *Vastattu*, and the user's own message list has the reply and its picture.
