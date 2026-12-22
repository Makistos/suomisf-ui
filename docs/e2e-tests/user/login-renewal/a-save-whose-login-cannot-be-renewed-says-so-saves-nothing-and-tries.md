# a save whose login cannot be renewed says so, saves nothing and tries the renewal once

- **Spec:** `tests/user/login-renewal.spec.ts`
- **Page:** `/works/:id`
- **Role:** user
- **Data:** work 12 (Beta); saves nothing
- **Checks:** a refused renewal: message with a login link, one try, no mark on the page or in the backend, no login token in the console
- **Code:** `6097ff5c`

**Aim:** when the renewal is refused too (after 30 days), the user is told to log in again, and the page doesn't show an unsaved mark as saved or keep trying.

**Steps:**

1. Open work 12 unread. From now on both saves and the login renewal are refused as expired.
2. Click *Pidin*: the save is refused and the renewal is tried once.
3. The message *Tallennus epäonnistui* says that the login has expired; its *Kirjaudu uudelleen* link returns to this page after the login.
4. The page goes back to showing the work as unread.
5. The backend has no mark, the stored login is unchanged, and the console never showed the login token.
