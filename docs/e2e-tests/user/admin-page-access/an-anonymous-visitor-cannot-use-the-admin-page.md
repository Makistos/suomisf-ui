# an anonymous visitor cannot use the admin page

- **Spec:** `tests/user/admin-page-access.spec.ts`
- **Page:** `/admin`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** no access for a visitor
- **Code:** `6686baad`

**Aim:** the admin tools are for admins only.

**Steps:**

1. Open `/admin` without signing in: *Ei käyttöoikeutta* is shown and the work search is not there.
