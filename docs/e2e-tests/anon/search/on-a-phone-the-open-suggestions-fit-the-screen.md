# on a phone the open suggestions fit the screen

- **Spec:** `tests/anon/search.spec.ts`
- **Page:** `/`
- **Role:** visitor
- **Data:** search "asimov"
- **Checks:** suggestion panel within the screen, no sideways scroll on a phone
- **Code:** `7a01c6f6`

**Aim:** the suggestions can be read on a phone.

**Steps:**

1. At 390 px wide type "asimov": the panel is within the screen and the page does not scroll sideways.
