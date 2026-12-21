# /faq#laitos opens at that answer and the list marks it; a question in the list jumps to its answer

- **Spec:** `tests/admin/faq-new.spec.ts`
- **Page:** `/faq#laitos`
- **Role:** admin
- **Data:** none of its own
- **Checks:** link to an answer, current question marked, jump inside the page
- **Code:** `55cc4b60`

**Aim:** an answer can be linked to, and the list shows where the reader is.

**Steps:**

1. Open `/faq#laitos`: that question is in view and marked in the list.
2. Click another question: the URL, the view and the mark follow.
