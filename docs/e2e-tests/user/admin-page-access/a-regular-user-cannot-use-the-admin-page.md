# a regular user cannot use the admin page

- **Spec:** `tests/user/admin-page-access.spec.ts`
- **Page:** `/admin`
- **Role:** user
- **Data:** none of its own
- **Checks:** no access for a regular user
- **Code:** `5137cd2a`

**Aim:** the admin tools are for admins only.

**Steps:**

1. Open `/admin`: *Ei käyttöoikeutta* and *Sivu on vain ylläpitäjille.* are shown.
2. The row of tool buttons (*Työkalut*) is not there.
