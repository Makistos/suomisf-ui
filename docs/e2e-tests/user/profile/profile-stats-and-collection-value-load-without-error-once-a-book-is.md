# profile stats and collection value load without error once a book is owned

- **Spec:** `tests/user/profile.spec.ts`
- **Page:** `/works/:id`, `/users/:id`
- **Role:** user
- **Data:** work 1; marks an edition owned
- **Checks:** statistics tab, collection value dialog, no page errors
- **Code:** `97b1173d`

**Aim:** a collection's statistics and value load once there is a book.

**Steps:**

1. Open work 1, mark an edition owned and save.
2. Open the own profile and *Tilastot*: the genre chart's heading is shown.
3. *Kokoelman arvon erittely* opens the value dialog. There were no page errors.
