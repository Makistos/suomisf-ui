# a failed random pick request shows its own error, and the rest of the page stays

- **Spec:** `tests/admin/front-new.spec.ts`
- **Page:** `/`
- **Role:** admin
- **Data:** the API's failure is made up
- **Checks:** error with retry in one part, the rest stays
- **Code:** `42405644`

**Aim:** a failure in the random books doesn't take the page down.

**Steps:**

1. Make the draw fail and open the page: its place has the error and *Yritä uudelleen*.
2. The eight newest books are there.
