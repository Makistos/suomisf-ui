# logout clears the session

- **Spec:** `tests/user/auth.spec.ts`
- **Page:** `/`
- **Role:** user
- **Data:** Test User
- **Checks:** logout from the menu, stored session removed
- **Code:** `c1d40097`

**Aim:** logging out really ends the session in the browser.

**Steps:**

1. Open the user menu and choose *Kirjaudu ulos*.
2. The name disappears from the menu and the stored user is gone.
