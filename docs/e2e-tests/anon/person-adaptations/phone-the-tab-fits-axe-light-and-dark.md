# phone: the tab fits; axe light and dark

- **Spec:** `tests/anon/person-adaptations.spec.ts`
- **Page:** `/people/:id?osio=sovitukset`
- **Role:** visitor
- **Data:** Frank Herbert (1960), E2E seed
- **Checks:** axe light and dark, no sideways scroll on a phone
- **Code:** `08a53180`

**Aim:** the tab is accessible in both colour schemes and fits a phone.

**Steps:**

1. Open the tab and scan the panel with axe, in light and in dark: no violations.
2. At 390 px wide the page does not scroll sideways.
