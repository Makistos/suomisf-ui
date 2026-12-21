# the facts line opens the tab

- **Spec:** `tests/anon/person-adaptations.spec.ts`
- **Page:** `/people/:id`
- **Role:** visitor
- **Data:** Frank Herbert (1960), E2E seed
- **Checks:** facts link, opens the tab, URL state, scrolls into view
- **Code:** `0e29344c`

**Aim:** the fact *2 sovitusta ↓* takes the reader to the adaptations.

**Steps:**

1. Open Herbert: the fact *Sovitukset* is a link *2 sovitusta ↓*.
2. Click it: the URL gets `osio=sovitukset`, the tab is selected and the series block is in view.
