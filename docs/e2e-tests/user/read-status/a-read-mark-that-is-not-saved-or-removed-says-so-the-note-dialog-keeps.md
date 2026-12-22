# a read mark that is not saved or removed says so; the note dialog keeps its text and saves both

- **Spec:** `tests/user/read-status.spec.ts`
- **Page:** `/works/:id`
- **Role:** user
- **Data:** work 13 (Glitch); marks it read with a note and removes the mark
- **Checks:** error messages for a failed read mark, note and removal; the note dialog keeps its text; saving again saves both
- **Code:** `afb74ae5`

**Aim:** a failed read mark is not silent, and a written note is not lost.

**Steps:**

1. Open work 13 unread. From now on read marks fail with a server error.
2. Choose *En pitänyt*: *Tallennus epäonnistui* gives the server's reason and no opinion is chosen.
3. Write a note in the dialog that opened and save: a second message, and the dialog is still open with the note.
4. Saves work again: save once more. The opinion and the note are saved together, the dialog closes and *En pitänyt* is chosen.
5. Saves fail again: click *En pitänyt* to remove the mark. A third message, and the opinion stays chosen.
6. Saves work again: click it once more, and the mark is gone.
