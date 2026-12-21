# the year fields follow Back and Forward

- **Spec:** `tests/anon/adaptations.spec.ts`
- **Page:** `/sovitukset`
- **Role:** visitor
- **Data:** E2E seed
- **Checks:** year filter, one history step, Back and Forward
- **Code:** `8a685d19`

**Aim:** the year fields follow the browser's Back and Forward.

**Steps:**

1. Type work years 1970–1980 and leave the field: the URL and the list follow.
2. Go back: the URL has no years and both fields are empty; leaving the empty field doesn't bring them back.
3. Go forward: the first field is 1970 again.
