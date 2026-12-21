# registering a new account logs it in

- **Spec:** `tests/anon/register.spec.ts`
- **Page:** `/`, `/register`
- **Role:** visitor
- **Data:** creates a user `E2E_TEST_user_…`
- **Checks:** account menu, registration, signed in after it, no secrets in the console
- **Code:** `e013b4e2`

**Aim:** a new account works at once and its password never reaches the console.

**Steps:**

1. Choose Käyttäjätili › Rekisteröidy and fill in name, e-mail and the password twice.
2. Submit: the menu shows the new user, who is also in the browser's storage.
3. The console has neither the password nor a token.
