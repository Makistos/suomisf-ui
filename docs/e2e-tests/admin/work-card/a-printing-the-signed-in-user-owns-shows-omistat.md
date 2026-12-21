# a printing the signed-in user owns shows Omistat

- **Spec:** `tests/admin/work-card.spec.ts`
- **Group:** in the front page's latest additions
- **Page:** `/`, work card
- **Role:** admin
- **Data:** the ownership is made up in the API's answer
- **Checks:** owned printing marked
- **Code:** `62b97f82`

**Aim:** a signed-in user sees in the card that they own the book.

**Steps:**

1. Answer that the user owns the first printing, and hover a cover: the card says *Omistat*.
