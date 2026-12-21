# the tool and the menu show the unread count; the tool has no accessibility violations, light and dark

- **Spec:** `tests/admin/feedback-admin.spec.ts`
- **Page:** `/admin?tyokalu=palaute`
- **Role:** admin
- **Data:** a visitor's message through the API (not deleted)
- **Checks:** unread count in the tool list and the menu, axe light and dark
- **Code:** `a5b2b805`

**Aim:** admins notice new messages, and the tool is accessible.

**Steps:**

1. The tool list and the menu's *Ylläpito* have the number of unread messages.
2. Open a message and scan the tool with axe, light and dark: no violations.
