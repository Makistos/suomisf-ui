# "Luo tunnus" on the login page opens the register page; it links back

- **Spec:** `tests/anon/account.spec.ts`
- **Page:** `/login`, `/register`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** links between login and register, URL
- **Code:** `40a84179`

**Aim:** a visitor finds their way from login to creating an account, and back.

**Steps:**

1. Open `/login` and click *Luo tunnus*.
2. The URL is `/register`, the heading *Luo tunnus* is shown and there is no not-found text.
3. Click *Kirjaudu*: the URL is `/login`.
