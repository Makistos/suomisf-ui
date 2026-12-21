# chips, letters and selects update the results at once; a letter loads one page quickly

- **Spec:** `tests/admin/bookindex-new.spec.ts`
- **Page:** `/bookindex`
- **Role:** admin
- **Data:** none of its own
- **Checks:** type and genre chips, letters, nationality, answer in under 3 seconds, URL state, clearing
- **Code:** `b84c59f6`

**Aim:** the filters work at once, without a search button.

**Steps:**

1. Choose *Kokoelma* and *Kauhu*: the total falls and the count names both.
2. Choose the letter L: the answer comes in under 3 seconds. Choose *Yhdysvallat*.
3. *Tyhjennä*: the plain URL and the first total.
