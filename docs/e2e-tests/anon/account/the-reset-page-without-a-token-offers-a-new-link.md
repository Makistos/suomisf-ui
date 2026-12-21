# the reset page without a token offers a new link

- **Spec:** `tests/anon/account.spec.ts`
- **Page:** `/reset-password`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** missing token message, link to a new one
- **Code:** `a2fc72cf`

**Aim:** a broken reset link leads on instead of to a dead end.

**Steps:**

1. Open `/reset-password` without a token.
2. The alert says the link is missing or invalid, and *Pyydä uusi linkki* leads to `/forgot-password`.
