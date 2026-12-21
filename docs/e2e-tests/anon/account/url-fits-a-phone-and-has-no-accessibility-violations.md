# ${url} fits a phone and has no accessibility violations

- **Spec:** `tests/anon/account.spec.ts`
- **Page:** `/login`, `/register`, `/forgot-password`, `/reset-password`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** axe, no sideways scroll on a phone
- **Cases:** `/login`, `/register`, `/forgot-password`, `/reset-password`
- **Code:** `4ec843b4`

**Aim:** each account page is accessible and fits a phone.

**Steps:**

1. Open the page and wait for the account card.
2. Scan the account area with axe: no violations.
3. At 390 px wide the page does not scroll sideways.
