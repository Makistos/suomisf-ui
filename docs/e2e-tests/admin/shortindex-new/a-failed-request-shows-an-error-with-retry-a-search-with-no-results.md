# a failed request shows an error with retry; a search with no results offers to clear

- **Spec:** `tests/admin/shortindex-new.spec.ts`
- **Page:** `/shortstoryindex`
- **Role:** admin
- **Data:** the API's failure is made up
- **Checks:** empty search message, error with retry
- **Code:** `8d48dd85`

**Aim:** the page explains an empty search and recovers from a failed request.

**Steps:**

1. Search a name that doesn't exist: the page says nothing was found.
2. Make the request fail: the error is shown. *Yritä uudelleen* brings the rows.
