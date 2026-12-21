# a title with a long word stays in its column, on desktop and on a phone

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** works 3699 and 1758 (long words in the title)
- **Checks:** long title stays in its column, no sideways scroll on a phone
- **Code:** `59ea2421`

**Aim:** a long word in a title doesn't run over the side.

**Steps:**

1. At 1400 px wide the title's text ends before the side column.
2. At 390 px wide the page does not scroll sideways.
