# a message's HTML shows as text

- **Spec:** `tests/admin/feedback-admin.spec.ts`
- **Page:** `/admin?tyokalu=palaute&viesti=…`
- **Role:** admin
- **Data:** a visitor's message with HTML in it, through the API
- **Checks:** HTML shown as text, no script run
- **Code:** `b9320127`

**Aim:** a message can't run code in an admin's browser.

**Steps:**

1. Send a message with an image tag that would run a script, and open it.
2. The list and the message show the tag as text; there is no image and the script didn't run.
