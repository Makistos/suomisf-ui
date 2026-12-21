# the return path never leads off the site

- **Spec:** `tests/anon/account.spec.ts`
- **Page:** `/login`
- **Role:** visitor
- **Data:** logs in as Test User
- **Checks:** login form, return address to another site refused
- **Code:** `4689c660`

**Aim:** a crafted login link can't send the user to another site.

**Steps:**

1. Open `/login` with the return address `//example.invalid/x`.
2. The page names no page to return to.
3. Log in: the front page of this site opens.
