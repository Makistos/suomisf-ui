# a failed request says so, with retry and a way back to name order

- **Spec:** `tests/admin/people-new.spec.ts`
- **Page:** `/people?jarjestys=-kansia`
- **Role:** admin
- **Data:** the API's failure is made up
- **Checks:** error with retry, way back to the name order
- **Code:** `d527fe07`

**Aim:** the page recovers from a sorting that fails.

**Steps:**

1. Make sorting by covers fail: the error is shown. *Yritä uudelleen* brings the rows.
2. Fail again: *palaa nimijärjestykseen* brings the plain list.
