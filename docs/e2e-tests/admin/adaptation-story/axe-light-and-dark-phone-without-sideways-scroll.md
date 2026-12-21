# axe light and dark; phone without sideways scroll

- **Spec:** `tests/admin/adaptation-story.spec.ts`
- **Group:** Sovitukset page
- **Page:** `/sovitukset?pohja=novellit`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** axe light and dark, no sideways scroll on a phone
- **Code:** `8592ba6e`

**Aim:** the page is accessible and fits a phone when it shows stories.

**Steps:**

1. Scan the list with axe, light and dark: no violations.
2. At 390 px wide the page does not scroll sideways and the chips are there.
