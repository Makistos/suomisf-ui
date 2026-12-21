# on a phone the rows are cards with a sort select; the page fits

- **Spec:** `tests/admin/magazines-new.spec.ts`
- **Page:** `/magazines`
- **Role:** admin
- **Data:** none of its own
- **Checks:** phone cards with a sort list, URL state, no sideways scroll on a phone
- **Code:** `31505e7a`

**Aim:** the list can be read and sorted on a phone.

**Steps:**

1. At 390 px wide there is a sort list and no sideways scroll.
2. Choose *Eniten numeroita*: the URL follows and the rows tell their unit.
