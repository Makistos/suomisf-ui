# marking a work as read (liked) with a note shows both under the profile read tab

- **Spec:** `tests/user/read-status.spec.ts`
- **Page:** `/works/:id`, `/users/:id`
- **Role:** user
- **Data:** work 2 (Verenluovuttajan muistikirja); marks it read with a note
- **Checks:** read opinions with names, note dialog, book and note in the profile's Luetut
- **Code:** `2bb3ef36`

**Aim:** a book marked as read, with a note, is in the user's read list.

**Steps:**

1. Open work 2: the three opinions have names for screen readers. Clear an earlier choice.
2. Choose *Pidin*: the dialog asks for a note; write one and save.
3. The note's button shows the note and opens it for editing.
4. Open the own profile and *Luetut*: the book and the note are listed.
