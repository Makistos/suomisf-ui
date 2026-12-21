# the publisher's edition list gives a logged-in user their own counts

- **Spec:** `tests/user/publisher-version.spec.ts`
- **Page:** API `/api/publishers/:id/editions`
- **Role:** user
- **Data:** publisher 387, year 1976
- **Checks:** own counts only for a signed-in user (API, no page)
- **Code:** `12becfdc`

**Aim:** the publisher page gets the reader's own counts, and only when there is a reader.

**Steps:**

1. Ask for the publisher's editions with the user's token: the answer has the counts of owned and wished editions.
2. Ask without a token: the counts are null.
