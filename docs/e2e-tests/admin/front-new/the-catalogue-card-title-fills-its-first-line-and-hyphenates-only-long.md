# the catalogue card title fills its first line and hyphenates only long words

- **Spec:** `tests/admin/front-new.spec.ts`
- **Page:** `/`
- **Role:** admin
- **Data:** none of its own
- **Checks:** title's hyphenation, wrapping and size
- **Code:** `2c13b180`

**Aim:** the drawn book's title isn't broken in odd places.

**Steps:**

1. Read the title's style: only long words are hyphenated, lines fill from the start and the size is 23 px.
