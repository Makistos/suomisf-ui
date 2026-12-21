# a regular user sees no admin controls on content pages

- **Spec:** `tests/user/no-admin-ui.spec.ts`
- **Page:** `/works/:id`, `/magazines/:id`
- **Role:** user
- **Data:** work 63, magazine 6
- **Checks:** admin SpeedDial and menu absent
- **Code:** `5bedf92d`

**Aim:** a regular user sees no admin controls on content pages.

**Steps:**

1. Open work 63: there is no SpeedDial.
2. Open magazine 6: there is no SpeedDial and no *Ylläpito* text.
