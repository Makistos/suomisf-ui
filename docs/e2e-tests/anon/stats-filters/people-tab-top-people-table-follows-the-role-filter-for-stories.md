# people tab top-people table follows the role filter for stories

- **Spec:** `tests/anon/stats-filters.spec.ts`
- **Page:** `/stats?tab=henkilot`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** role filter refetches and redraws the table (stories)
- **Code:** `dae1a9be`

**Aim:** the top-people table follows the chosen role for stories too.

**Steps:**

1. Open the tab and choose *Novellit*.
2. Choose the role *Kääntäjä*: the data is fetched for that role, the heading names it and the first row changes to a linked translator.
