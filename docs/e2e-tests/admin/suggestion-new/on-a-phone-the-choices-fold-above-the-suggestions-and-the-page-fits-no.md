# on a phone the choices fold above the suggestions and the page fits; no accessibility violations

- **Spec:** `tests/admin/suggestion-new.spec.ts`
- **Page:** `/suggestions?genre=…`
- **Role:** admin
- **Data:** none of its own
- **Checks:** axe, folded filters and no sideways scroll on a phone
- **Code:** `d787315b`

**Aim:** the page is accessible, and on a phone the suggestions come first.

**Steps:**

1. Scan the page with axe: no violations.
2. At 390 px wide the choices are folded behind *Rajaukset (1)* and the first suggestion is in view.
3. Open the fold: the genres are shown and the page does not scroll sideways.
