# the backend's message shows in the card

- **Spec:** `tests/admin/adaptation-edit.spec.ts`
- **Page:** `/works/:id`, adaptations dialog
- **Role:** admin
- **Data:** work 5332; the API's refusal is made up
- **Checks:** API's message in the form
- **Code:** `e602e6b6`

**Aim:** a link that isn't accepted is explained where it was typed.

**Steps:**

1. Type a link of a wrong site and save: the card shows the API's message.
