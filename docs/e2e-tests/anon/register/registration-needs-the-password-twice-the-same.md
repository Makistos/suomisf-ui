# registration needs the password twice, the same

- **Spec:** `tests/anon/register.spec.ts`
- **Page:** `/register`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** passwords must match, no request sent
- **Code:** `f89ec8a8`

**Aim:** a mistyped password doesn't create an account.

**Steps:**

1. Open the register page from the menu and give two different passwords.
2. Submit: *Salasanat eivät täsmää* is shown on the second field and no request was sent.
