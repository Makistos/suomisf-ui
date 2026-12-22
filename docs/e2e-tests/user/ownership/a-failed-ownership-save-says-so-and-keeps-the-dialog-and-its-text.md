# a failed ownership save says so and keeps the dialog and its text; saving again works

- **Spec:** `tests/user/ownership.spec.ts`
- **Page:** `/works/:id`
- **Role:** user
- **Data:** work 9; marks its edition owned and removes the mark
- **Checks:** error message, dialog and typed text kept, saving again
- **Code:** `b2cf93a6`

**Aim:** a failed ownership save is not silent, and the user can try again without typing the text again.

**Steps:**

1. Open work 9. From now on ownership saves fail with a server error.
2. Give four stars, write a text in the dialog and save.
3. The message *Tallennus epäonnistui* gives the server's reason; the dialog is still open with the text, and no stars are shown.
4. Saves work again: save once more. The four stars and the text are sent, the dialog closes and the stars show.
5. Clear the stars: the edition is not owned.
