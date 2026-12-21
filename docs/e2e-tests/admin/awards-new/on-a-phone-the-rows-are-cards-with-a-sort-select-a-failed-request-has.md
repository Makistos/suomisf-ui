# on a phone the rows are cards with a sort select; a failed request has retry; no accessibility violations

- **Spec:** `tests/admin/awards-new.spec.ts`
- **Page:** `/awards`
- **Role:** admin
- **Data:** the API's failure is made up
- **Checks:** phone cards with a sort list, no sideways scroll on a phone, site background, axe, error with retry
- **Code:** `02273edb`

**Aim:** the page works on a phone, is accessible and recovers from a failed request.

**Steps:**

1. At 390 px wide there is a sort list and no sideways scroll; sorting by winners is in the URL.
2. At 1280 px the background is the site's own and axe finds no violations.
3. Make the request fail and reload: the error is shown. *Yritä uudelleen* brings the rows.
