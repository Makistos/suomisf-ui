# the Sovitukset section with both admin buttons; adaptation links leave the link list

- **Spec:** `tests/admin/adaptation-series.spec.ts`
- **Group:** series page
- **Page:** `/bookseries/:id`
- **Role:** admin
- **Data:** series 375 (Spiderwickin kronikat)
- **Checks:** adaptation listed with its links, admin buttons, link list without adaptation links, axe
- **Code:** `0aaa8d90`

**Aim:** a film based on a whole series is shown on the series' page.

**Steps:**

1. Open the series: the film with its director, year and links, without a note on where it comes from.
2. Both admin buttons are there. The ordinary link list has only Wikipedia.
3. Scan the page with axe: no violations.
