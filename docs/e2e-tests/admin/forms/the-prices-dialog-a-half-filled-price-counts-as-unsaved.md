# the prices dialog: a half-filled price counts as unsaved

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** `/works/:id`, printing's price dialog
- **Role:** admin
- **Data:** work 10; nothing is saved
- **Checks:** question before discarding a half-filled price
- **Code:** `f20499b7`

**Aim:** a price that is being written isn't lost by accident.

**Steps:**

1. *Lisää hinta*: type a product number and press Esc: the question names the price. Discard: the dialog closes.
