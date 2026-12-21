# Test User is logged in and sees no admin menu

- **Spec:** `tests/user/smoke.spec.ts`
- **Page:** `/`
- **Role:** user
- **Data:** Test User
- **Checks:** signed-in name shown, admin menu absent
- **Code:** `c9504be3`

**Aim:** the ready-made user session of the tests works and is not an admin's.

**Steps:**

1. The menu shows Test User and no *Ylläpito*.
