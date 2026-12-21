# the profile page no longer has the incomplete-work search

- **Spec:** `tests/user/admin-page-access.spec.ts`
- **Page:** `/users/:id`
- **Role:** user
- **Data:** own profile
- **Checks:** old tool absent
- **Code:** `d114dd91`

**Aim:** the search for incomplete works, moved to the admin page, is gone from the profile.

**Steps:**

1. Open the own profile: the tab *Kokoelma* is shown and the button *Satunnainen keskeneräinen teos* is not.
