# the password can be shown and hidden; empty fields say what is missing without a request

- **Spec:** `tests/anon/account.spec.ts`
- **Page:** `/login`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** empty-field messages, no request sent, show and hide password
- **Code:** `d447c9e5`

**Aim:** the login form tells what is missing by itself, and the password can be checked before sending.

**Steps:**

1. Count requests to `/api/login`, open `/login` and click *Kirjaudu* with empty fields.
2. *Anna käyttäjätunnus* and *Anna salasana* are shown; no request was sent.
3. Type a password; *Näytä salasana* makes it readable, *Piilota salasana* hides it again.
