# people tab can count books and stories together

- **Spec:** `tests/anon/stats-filters.spec.ts`
- **Page:** `/stats?tab=henkilot`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** material filter refetches and redraws the table
- **Code:** `98211be9`

**Aim:** books and stories can be counted together.

**Steps:**

1. Choose *Kaikki* in the filters: the data is fetched for both and the column says *Teoksia ja novelleja*.
