# a failed request says so and keeps the link; a sparse work leaves rows out

- **Spec:** `tests/admin/work-card.spec.ts`
- **Group:** on Kirjaehdotukset
- **Page:** `/suggestions`, work card
- **Role:** admin
- **Data:** the API's failure and a work with little data are made up
- **Checks:** error in the card, empty facts left out
- **Code:** `6a9e9f01`

**Aim:** the card copes with a failed request and with missing data.

**Steps:**

1. Make the request fail and hover: the card says so and still links to the work.
2. Answer without description, awards and series: the card has no rows for them.
