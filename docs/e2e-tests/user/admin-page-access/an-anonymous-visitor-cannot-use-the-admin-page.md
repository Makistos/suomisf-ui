# an anonymous visitor cannot use the admin page

- **Spec:** `tests/user/admin-page-access.spec.ts`
- **Page:** `/admin`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** no access for a visitor
- **Code:** `64b235d6`

**Aim:** the admin tools are for admins only.

**Steps:**

1. Open `/admin` without signing in: *Ei käyttöoikeutta* is shown and the row of tool buttons (*Työkalut*) is not there.
