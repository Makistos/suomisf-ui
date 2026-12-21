# password reset works end to end without email access

- **Spec:** `tests/user/password-reset.spec.ts`
- **Page:** `/forgot-password`, `/reset-password`, `/login`
- **Role:** visitor
- **Data:** changes Test User's password and restores it; run alone
- **Checks:** reset request, new password through the link, login with it
- **Code:** `5ab1a7c0`

**Aim:** a forgotten password can be replaced from start to finish.

**Steps:**

1. Ask for a reset link: the answer doesn't tell whether the address exists.
2. Make a token on the backend, open the reset page with it and set a new password: *Salasanasi on vaihdettu*.
3. Log in with the new password.
4. Set the original password back with a new token.
