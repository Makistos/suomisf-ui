# the admins' discussion is saved as rich text and sanitised

- **Spec:** `tests/admin/feedback-admin.spec.ts`
- **Page:** `/admin?tyokalu=palaute&viesti=…`
- **Role:** admin
- **Data:** a visitor's message through the API (not deleted)
- **Checks:** admins' discussion saved with its writer, formatting kept, script removed
- **Code:** `89581dff`

**Aim:** admins can discuss a message safely.

**Steps:**

1. Write in the discussion and save: it names Test Admin.
2. Save bold text with a script through the API and reload: the bold stays and the script didn't run.
