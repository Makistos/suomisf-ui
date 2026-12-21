# wrong password shows an inline error, no crash

- **Spec:** `tests/user/auth.spec.ts`
- **Page:** `/login`
- **Role:** visitor
- **Data:** Test User with a wrong password
- **Checks:** error message in the form, no page error
- **Code:** `62ae2165`

**Aim:** a wrong password is explained and breaks nothing.

**Steps:**

1. Log in with a wrong password: the alert says *Väärä salasana*.
2. There were no page errors.
