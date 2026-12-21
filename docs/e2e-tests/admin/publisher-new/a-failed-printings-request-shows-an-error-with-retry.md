# a failed printings request shows an error with retry

- **Spec:** `tests/admin/publisher-new.spec.ts`
- **Page:** `/publishers/:id`
- **Role:** admin
- **Data:** publisher 387; the API's failure is made up
- **Checks:** error with retry
- **Code:** `3c8455ff`

**Aim:** the page recovers from a failed request.

**Steps:**

1. Make the printings fail: the error is shown. *Yritä uudelleen* brings the rows.
