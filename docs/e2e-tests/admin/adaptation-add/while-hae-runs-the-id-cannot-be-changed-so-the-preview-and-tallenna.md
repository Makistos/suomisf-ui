# while Hae runs the id cannot be changed, so the preview and Tallenna are about the same item

- **Spec:** `tests/admin/adaptation-add.spec.ts`
- **Page:** `/works/:id`, new adaptation dialog
- **Role:** admin
- **Data:** work 5332; the API's slow answer is made up
- **Checks:** field locked while fetching
- **Code:** `af59a733`

**Aim:** what is saved is always what the preview shows.

**Steps:**

1. Fetch with a slow answer: the id can't be changed until the preview is there.
