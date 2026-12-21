# statistics that fail to load show an error with retry

- **Spec:** `tests/admin/bookindex-new.spec.ts`
- **Page:** `/bookindex?tilastot=1`
- **Role:** admin
- **Data:** Le Guin; the API's failure is made up
- **Checks:** error with retry in the statistics
- **Code:** `3079cfa9`

**Aim:** the statistics recover from a failed request.

**Steps:**

1. Make the request fail: the error is shown. *Yritä uudelleen* brings the numbers.
