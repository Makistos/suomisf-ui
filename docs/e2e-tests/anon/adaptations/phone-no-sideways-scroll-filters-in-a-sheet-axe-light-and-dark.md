# phone: no sideways scroll, filters in a sheet; axe light and dark

- **Spec:** `tests/anon/adaptations.spec.ts`
- **Page:** `/sovitukset`
- **Role:** visitor
- **Data:** E2E seed
- **Checks:** axe light and dark, no sideways scroll on a phone, phone filter sheet
- **Code:** `d96f8b08`

**Aim:** the page is accessible in both colour schemes and usable on a phone.

**Steps:**

1. Scan the page with axe in light and dark: no violations.
2. At 390 px wide the page does not scroll sideways and the filters are hidden.
3. *Suodata* opens a sheet with the author field.
