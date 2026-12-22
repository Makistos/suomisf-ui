# an edition whose ownership cannot be removed stays owned, with a message

- **Spec:** `tests/user/ownership.spec.ts`
- **Page:** `/works/:id`
- **Role:** user
- **Data:** work 10; marks its edition owned and removes the mark
- **Checks:** error message for a failed removal, stars kept
- **Code:** `c90fd8c7`

**Aim:** a failed removal is not silent, and the page doesn't show the edition as removed.

**Steps:**

1. Open work 10, give two stars and save.
2. Removing now fails with a server error. Clear the stars: *Tallennus epäonnistui* is shown and the two stars stay.
3. Removing works again: clear the stars, and they are gone.
