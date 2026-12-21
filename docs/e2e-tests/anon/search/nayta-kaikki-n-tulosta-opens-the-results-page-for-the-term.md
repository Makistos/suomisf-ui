# "Näytä kaikki N tulosta" opens the results page for the term

- **Spec:** `tests/anon/search.spec.ts`
- **Page:** `/`, `/search`
- **Role:** visitor
- **Data:** search "asimov" (21 hits)
- **Checks:** *Näytä kaikki* count and link to the results page
- **Code:** `684db187`

**Aim:** the reader gets from the suggestions to all results.

**Steps:**

1. Type "asimov": the last row says *Näytä kaikki 21 tulosta*.
2. Click it: `/search?q=asimov&titles=1` opens.
