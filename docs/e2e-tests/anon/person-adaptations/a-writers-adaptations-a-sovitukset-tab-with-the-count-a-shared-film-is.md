# a writer's adaptations: a Sovitukset tab with the count; a shared film is one series block

- **Spec:** `tests/anon/person-adaptations.spec.ts`
- **Page:** `/people/:id?osio=sovitukset`
- **Role:** visitor
- **Data:** Frank Herbert (1960), E2E seed
- **Checks:** tab with a count and its place, URL state, shared adaptation as one series block, work row, link to `/sovitukset`
- **Code:** `0427d23b`

**Aim:** a writer's page lists the adaptations of their books, a shared film once.

**Steps:**

1. Open Herbert: the tab *Sovitukset* has the count 2 and comes right after *Sarjat*.
2. Click it: the URL gets `osio=sovitukset` and the tab is selected.
3. The 1984 film is one block of the series Dyyni with three books; work 5332 has its own row with the 2000 series.
4. There are no author headings; the TMDb credit and *Kaikki sovitukset →* are at the foot. The page has no separate Sovitukset section.
