# a save whose login cannot be renewed saves nothing and tries the renewal once

- **Spec:** `tests/user/login-renewal.spec.ts`
- **Page:** `/works/:id`
- **Role:** user
- **Data:** work 12 (Beta); saves nothing
- **Checks:** a refused renewal: one try, no mark on the page or in the backend
- **Code:** `6d1790fe`

**Aim:** when the renewal is refused too (after 30 days), the page doesn't show an unsaved mark as saved or keep trying.

**Steps:**

1. Open work 12 unread. From now on both saves and the login renewal are refused as expired.
2. Click *Pidin*: the save is refused and the renewal is tried once.
3. The page goes back to showing the work as unread.
4. The backend has no mark, and the stored login is unchanged.
