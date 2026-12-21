# a non-admin gets no Palaute tool

- **Spec:** `tests/admin/feedback-admin.spec.ts`
- **Page:** `/admin?tyokalu=palaute`
- **Role:** user
- **Data:** none of its own
- **Checks:** admin page refused
- **Code:** `10b92fe1`

**Aim:** the messages are for admins only.

**Steps:**

1. Open the tool as Test User: *Sivu on vain ylläpitäjille.* and no messages.
