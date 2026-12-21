# a failed request shows an error with retry; no accessibility violations

- **Spec:** `tests/admin/magazines-new.spec.ts`
- **Page:** `/magazines`
- **Role:** admin
- **Data:** the API's failure is made up
- **Checks:** error with retry, site background, axe
- **Code:** `19174d0b`

**Aim:** the page recovers from a failed request and is accessible.

**Steps:**

1. Make the request fail and open the page: the error is shown. *Yritä uudelleen* brings the rows.
2. The page's background is the site's own and axe finds no violations.
