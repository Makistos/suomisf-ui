# correct credentials log the user in

- **Spec:** `tests/user/auth.spec.ts`
- **Page:** `/login`
- **Role:** visitor
- **Data:** logs in as Test User
- **Checks:** login form, no secrets in the console
- **Code:** `f2f1ade4`

**Aim:** logging in works and leaves no password or token in the console.

**Steps:**

1. Log in with the right password: the menu shows Test User.
2. The console has neither the password nor a token.
