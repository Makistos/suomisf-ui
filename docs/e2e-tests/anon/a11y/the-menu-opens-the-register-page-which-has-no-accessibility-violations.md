# the menu opens the register page, which has no accessibility violations

- **Spec:** `tests/anon/a11y.spec.ts`
- **Page:** `/`, `/register`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** account menu, axe on the register card
- **Code:** `19b83094`

**Aim:** the register page reached from the menu is accessible.

**Steps:**

1. Open the front page and choose Käyttäjätili › Rekisteröidy.
2. The account card is shown.
3. Scan the account area with axe: no violations.
