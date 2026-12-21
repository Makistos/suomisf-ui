# reloading or closing the tab with unsaved changes gets the browser to ask; without changes it does not

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** `/works/:id`, work form
- **Role:** admin
- **Data:** work 10; nothing is saved
- **Checks:** browser asked to stay when there are unsaved changes
- **Code:** `6fbaa836`

**Aim:** closing the tab doesn't lose changes silently.

**Steps:**

1. Without changes leaving isn't stopped; with one it is; after undoing it it isn't.
