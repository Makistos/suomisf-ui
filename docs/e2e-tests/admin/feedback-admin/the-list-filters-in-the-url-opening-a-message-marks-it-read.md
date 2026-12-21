# the list filters in the URL; opening a message marks it read

- **Spec:** `tests/admin/feedback-admin.spec.ts`
- **Page:** `/admin?tyokalu=palaute`
- **Role:** admin
- **Data:** a visitor's message sent through the API (not deleted)
- **Checks:** state and topic filters, URL state, opening a message marks it read
- **Code:** `feed268b`

**Aim:** an admin finds new messages and sees which are read.

**Steps:**

1. Open the unread messages: the sent one is there. Open it: it becomes *Luettu* and is in the URL.
2. Choose the state *Valmis* and the topic *Bugit*: both are in the URL. Choose all again: the topic is gone.
