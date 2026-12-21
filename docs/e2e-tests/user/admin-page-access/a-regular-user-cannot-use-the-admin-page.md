# a regular user cannot use the admin page

- **Spec:** `tests/user/admin-page-access.spec.ts`
- **Page:** `/admin`
- **Role:** user
- **Data:** none of its own
- **Checks:** no access for a regular user
- **Code:** `65dccb2b`

**Aim:** the admin tools are for admins only.

**Steps:**

1. Open `/admin`: *Ei käyttöoikeutta* is shown.
2. None of the tools is there.
