# a reply shows as a count in the user menu, opening it clears the count, and the user answers with a picture

- **Spec:** `tests/user/my-feedback.spec.ts`
- **Page:** `/omat-viestit`
- **Role:** user
- **Data:** sends a message, an admin reply and an internal note through the API; answers with a picture
- **Checks:** message states, unread count in the menu, internal note never sent, answer with a picture
- **Code:** `445336fe`

**Aim:** a conversation with the admins works from the first message to the user's answer.

**Steps:**

1. Send a message through the API and open `/omat-viestit`: it is listed as waiting.
2. An admin replies and writes an internal note: the user menu shows an unread count and the row says *uusi vastaus*.
3. Open the message: the reply and the admin's name are shown. The internal note is neither on the page nor in the answer.
4. The state is *Vastattu* and the unread count has fallen by one.
5. Answer with a text and a picture: both are shown, the picture loads and the state is *Odottaa* again.
