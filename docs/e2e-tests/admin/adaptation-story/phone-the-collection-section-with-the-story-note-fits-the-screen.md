# phone: the collection section with the story note fits the screen

- **Spec:** `tests/admin/adaptation-story.spec.ts`
- **Group:** collection page
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** work 3658
- **Checks:** no sideways scroll on a phone
- **Code:** `afb57d9c`

**Aim:** the note on the story fits a phone.

**Steps:**

1. At 390 px wide the note is shown and the page does not scroll sideways.
