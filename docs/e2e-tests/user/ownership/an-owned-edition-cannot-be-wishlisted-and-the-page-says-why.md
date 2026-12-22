# an owned edition cannot be wishlisted, and the page says why

- **Spec:** `tests/user/ownership.spec.ts`
- **Page:** `/works/:id`
- **Role:** user
- **Data:** work 16 (Hopeasoturi); marks its edition owned and removes the mark
- **Checks:** the backend's own reason (*Painos on jo kokoelmassa.*) reaches the user, ownership unchanged
- **Code:** `9b9eb480`

**Aim:** pressing the bookmark of an owned book explains why nothing changes.

**Steps:**

1. Open work 16, give its edition three stars and save.
2. Click the bookmark: *Tallennus epäonnistui* says that the edition is already in the collection, and the three stars stay.
3. Clear the stars: the edition is not owned.
