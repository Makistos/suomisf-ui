# Lisää sovitus shows the error the backend gives, and Tallenna waits for a preview

- **Spec:** `tests/admin/adaptation-add.spec.ts`
- **Page:** `/works/:id`, new adaptation dialog
- **Role:** admin
- **Data:** work 5332; the API's refusal is made up
- **Checks:** API's message in the dialog, save disabled until a preview
- **Code:** `b3e4f165`

**Aim:** a wrong id is explained and nothing can be saved.

**Steps:**

1. *Tallenna* is disabled. Type "Dune" and fetch: the API's message is shown and *Tallenna* stays disabled.
