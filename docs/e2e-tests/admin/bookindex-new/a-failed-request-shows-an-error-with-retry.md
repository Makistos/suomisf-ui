# a failed request shows an error with retry

- **Spec:** `tests/admin/bookindex-new.spec.ts`
- **Page:** `/bookindex`
- **Role:** admin
- **Data:** Le Guin; the API's failure is made up
- **Checks:** error with retry
- **Code:** `3f20eaec`

**Aim:** the page recovers from a failed request.

**Steps:**

1. Make the request fail: the error is shown. *Yritä uudelleen* brings the rows.
