# on a phone the binding, Kansipaperi and Ylivetokannet are whole words on the card (Hobitti)

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** work 1505 (Hobitti)
- **Checks:** whole words on phone cards, no sideways scroll on a phone
- **Code:** `aec3c07d`

**Aim:** the binding's words aren't broken on a phone.

**Steps:**

1. At 390 px wide open the second edition: binding and ISBN have room, and no word is split on two lines.
