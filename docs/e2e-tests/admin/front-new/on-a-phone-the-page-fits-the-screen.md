# on a phone the page fits the screen

- **Spec:** `tests/admin/front-new.spec.ts`
- **Page:** `/`
- **Role:** admin
- **Data:** none of its own
- **Checks:** no sideways scroll on a phone, short search hint
- **Code:** `e0713e5e`

**Aim:** the page fits a phone, whichever books are drawn.

**Steps:**

1. At 390 px wide the search has its short hint and the page does not scroll sideways, also before the counts load.
2. Draw new books four times: still no sideways scroll.
