# logging in from a work page returns to it, and the page names where

- **Spec:** `tests/anon/account.spec.ts`
- **Page:** `/works/:id`, `/login`
- **Role:** visitor
- **Data:** work 10 (Vihreä matka); logs in as Test User
- **Checks:** login form, return address in the URL, return after login
- **Code:** `6e3f7a7c`

**Aim:** logging in takes the reader back to the page they came from.

**Steps:**

1. Open work 10 and choose Käyttäjätili › Kirjaudu.
2. The URL is `/login?paluu=%2Fworks%2F10` and the page says it returns to *Vihreä matka*.
3. Log in as Test User.
4. The work page is open again and the menu shows Test User.
