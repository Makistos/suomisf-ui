# latest works newest first, 20 at a time; "Näytä seuraavat 20" adds 20

- **Spec:** `tests/admin/latest-changes-new.spec.ts`
- **Page:** `/latest`
- **Role:** admin
- **Data:** none of its own
- **Checks:** 20 rows from the API, newest first, more on request
- **Code:** `1a1efad1`

**Aim:** the newest works come first and older ones can be loaded.

**Steps:**

1. Open the page: 20 works, the first one the API's newest.
2. *Näytä seuraavat 20*: 40 works.
