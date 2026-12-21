# off a data page there is no page box; unticking it sends no page

- **Spec:** `tests/anon/feedback.spec.ts`
- **Page:** `/bookindex`, `/works/:id`, feedback dialog
- **Role:** visitor
- **Data:** work 3984; sends a message
- **Checks:** no page box off a data page, unticked box sends no page, request body
- **Code:** `aafc9aeb`

**Aim:** the page is sent only when it makes sense and the sender wants it.

**Steps:**

1. Open the dialog on `/bookindex`: there is no page box.
2. Open it on work 3984, untick the box, choose *Muu palaute*, write and send.
3. The request has the kind "other" and no page.
