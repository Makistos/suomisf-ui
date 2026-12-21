# the admin page stays for admins only

- **Spec:** `tests/user/new-ui-default.spec.ts`
- **Page:** `/admin`
- **Role:** user
- **Data:** none of its own
- **Checks:** no access for a regular user
- **Code:** `ce9df6c7`

**Aim:** the admin page is for admins only.

**Steps:**

1. Open `/admin`: *Ei käyttöoikeutta* is shown.
