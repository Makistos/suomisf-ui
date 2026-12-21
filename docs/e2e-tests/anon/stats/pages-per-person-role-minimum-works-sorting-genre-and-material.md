# pages per person: role, minimum works, sorting, genre and material

- **Spec:** `tests/anon/stats.spec.ts`
- **Page:** `/stats?tab=henkilot`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** table of pages per person: role, minimum works, sorting, paging, genre and material filters
- **Code:** `d7e6c71c`

**Aim:** every control of the *Sivumäärät henkilöittäin* table works.

**Steps:**

1. The table starts with authors of at least 5 works, 20 rows, most pages first.
2. Change the minimum by typing and with its button: the number of people grows or falls and the rows follow it.
3. Sort by average both ways and by works; the average is pages divided by works.
4. Go to the next page: the rows start from 21.
5. Choose translators, editors and authors: the column's heading follows.
6. Filter by a genre: fewer people. Choose *Novellit*: the card is gone.
