# removing one of two lines asks first and leaves the tag alone

- **Spec:** `tests/admin/adaptation-edit.spec.ts`
- **Page:** `/works/:id`, adaptations dialog
- **Role:** admin
- **Data:** work 5332 with two adaptations; the API's answers are made up
- **Checks:** removal with a confirmation, cancelling, tag not offered while others remain, request's content
- **Code:** `91b0a874`

**Aim:** one of several adaptations can be removed without touching the tag.

**Steps:**

1. *Poista sovitus*: the question says other works don't change and has no tag choice. *Peruuta*: nothing is sent.
2. Remove it: the card is gone and the request leaves the tag.
