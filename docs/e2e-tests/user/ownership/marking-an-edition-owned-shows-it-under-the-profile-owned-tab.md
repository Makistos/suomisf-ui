# marking an edition owned shows it under the profile owned tab

- **Spec:** `tests/user/ownership.spec.ts`
- **Page:** `/works/:id`, `/users/:id`
- **Role:** user
- **Data:** work 63 (Etelän tähti); marks an edition owned
- **Checks:** ownership stars and dialog, book in the profile's collection
- **Code:** `24b7f7c2`

**Aim:** a book marked as owned is in the user's collection.

**Steps:**

1. Open work 63 and click the third star of an edition; save the dialog.
2. The stars show the condition.
3. Open the own profile: *Kokoelma* lists *Etelän tähti*.
