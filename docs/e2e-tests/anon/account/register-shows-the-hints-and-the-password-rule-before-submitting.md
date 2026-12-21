# register shows the hints and the password rule before submitting; forgot says how long the link lasts

- **Spec:** `tests/anon/account.spec.ts`
- **Page:** `/register`, `/forgot-password`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** field hints, password length rule, reset link's lifetime
- **Code:** `7bf9060a`

**Aim:** the account forms say their rules before and after submitting.

**Steps:**

1. Open `/register`: the hints of user name, e-mail and password (8–128 characters) are shown.
2. Type a five-letter password and submit: *Vähintään 8 merkkiä*.
3. Open `/forgot-password`, give an unknown address and submit: the status says the link is valid for an hour.
