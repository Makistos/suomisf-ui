# a search with no results says so; a failed request shows an error with retry

- **Spec:** `tests/admin/tags-new.spec.ts`
- **Page:** `/tags?haku=…`, `/tags?ryhma=tyylit`
- **Role:** admin
- **Data:** the API's failure is made up
- **Checks:** empty search message, error with retry
- **Code:** `eb22e653`

**Aim:** the page explains an empty search and recovers from a failed request.

**Steps:**

1. Open a search that matches nothing: the page says so.
2. Make the request fail and open a group: the error is shown. *Yritä uudelleen* brings the tags.
