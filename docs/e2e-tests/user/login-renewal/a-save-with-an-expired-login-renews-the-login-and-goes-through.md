# a save with an expired login renews the login and goes through

- **Spec:** `tests/user/login-renewal.spec.ts`
- **Page:** `/works/:id`
- **Role:** user
- **Data:** work 11 (Diminthras); marks it read, removed at the end
- **Checks:** login renewal, the refused save repeated, read mark and note in the backend
- **Code:** `ab41a64b`

**Aim:** a login that expired while the page was open (after 15 minutes) doesn't lose the user's change or log them out.

**Steps:**

1. Open work 11 unread. From now on a save with the current login is refused as expired, as the backend does.
2. Click *Pidin*: the save is refused, the login is renewed and the save repeated.
3. Write a note in the dialog and save it: it is saved with the new login, without another refusal.
4. The backend has the mark and the note, and the browser keeps the new login.
5. Reload the page: the user is still logged in and the mark is shown.
