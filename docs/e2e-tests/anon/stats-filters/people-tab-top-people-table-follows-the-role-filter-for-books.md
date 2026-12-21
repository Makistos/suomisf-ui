# people tab top-people table follows the role filter for books

- **Spec:** `tests/anon/stats-filters.spec.ts`
- **Page:** `/stats?tab=henkilot`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** role filter refetches and redraws the table (books)
- **Code:** `5eff40a9`

**Aim:** the top-people table follows the chosen role.

**Steps:**

1. Open the tab and note the first row of *Tuotteliaimmat henkilöt*.
2. Choose the role *Kääntäjä*: the data is fetched for that role, the heading names it and the first row changes to a linked translator.
