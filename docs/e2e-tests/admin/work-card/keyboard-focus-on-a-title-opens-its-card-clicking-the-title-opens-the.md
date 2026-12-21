# keyboard focus on a title opens its card; clicking the title opens the work page

- **Spec:** `tests/admin/work-card.spec.ts`
- **Group:** on Kirjaehdotukset
- **Page:** `/suggestions`, work card
- **Role:** admin
- **Data:** none of its own
- **Checks:** card opens on keyboard focus, title opens the work
- **Code:** `511d2339`

**Aim:** the card also works from the keyboard, and the title is still a link.

**Steps:**

1. Focus the first title: the card opens.
2. Click the title: the work's page opens.
