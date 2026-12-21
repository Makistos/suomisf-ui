# a failed request shows an error with retry

- **Spec:** `tests/admin/publishers-new.spec.ts`
- **Page:** `/publishers`
- **Role:** admin
- **Data:** the API's failure is made up
- **Checks:** error with retry
- **Code:** `9fc7c785`

**Aim:** the page recovers from a failed request.

**Steps:**

1. Make the request fail: the error is shown. *Yritä uudelleen* brings the rows.
