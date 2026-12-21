# a suggested pair is marked checked and hidden

- **Spec:** `tests/admin/admin-tools.spec.ts`
- **Page:** `/admin?tyokalu=asiasanaparit`
- **Role:** admin
- **Data:** the fifth suggested pair (sixth in Firefox); restored
- **Checks:** pair marked checked, checked pairs hidden
- **Code:** `d440bb67`

**Aim:** an admin can leave out the pairs already looked at.

**Steps:**

1. *Tarkistettu*, then *Piilota tarkistetut*: the pair is hidden.
2. Show them and take the mark off.
