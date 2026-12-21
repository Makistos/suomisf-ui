# Lisää linkillä sends a new line

- **Spec:** `tests/admin/adaptation-edit.spec.ts`
- **Page:** `/works/:id`, adaptations dialog
- **Role:** admin
- **Data:** work 5332; the API's answers are made up
- **Checks:** new adaptation by link, save disabled until filled, request's content
- **Code:** `a7895c55`

**Aim:** an adaptation can be added with just a link.

**Steps:**

1. *Lisää linkillä*: *Tallenna* is disabled. Type a TMDb link and save.
2. The request has the link and no key; the card closes.
