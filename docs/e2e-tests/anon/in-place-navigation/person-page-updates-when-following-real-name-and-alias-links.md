# person page updates when following real-name and alias links

- **Spec:** `tests/anon/in-place-navigation.spec.ts`
- **Page:** `/people/:id`
- **Role:** visitor
- **Data:** people 1429 (Outsider, a shared pen name) and 1428 (Haapakoski)
- **Checks:** real-name and pen-name links, content replaced without a remount
- **Code:** `2ee331c9`

**Aim:** following a link from one person to another replaces the whole content.

**Steps:**

1. Open Outsider and click the real person Haapakoski: the URL and heading change.
2. Click the pen name Outsider: its page is back.
