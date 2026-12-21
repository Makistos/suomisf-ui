# on a phone the page fits, the printings are cards and the view toggle is gone

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** works 1514 and 3984
- **Checks:** phone cards, order of the parts, no sideways scroll on a phone
- **Code:** `bd70ae67`

**Aim:** the page fits a phone in a sensible order.

**Steps:**

1. At 390 px wide neither work's page scrolls sideways, also with the tags open, and the printings are cards.
2. The reading mark comes after the record; then the fold button and the printings.
3. The facts are under the cover, the title right after the author, and the translators are readable on the cards.
