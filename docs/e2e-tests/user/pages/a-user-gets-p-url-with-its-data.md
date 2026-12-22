# a user gets ${p.url} with its data

- **Spec:** `tests/user/pages.spec.ts`
- **Page:** every page type, see Cases
- **Role:** user
- **Data:** none of its own
- **Checks:** the page's marker, no failed API request
- **Cases:** the 27 addresses of `PAGES` (`tests/fixtures/pages.ts`), and `/users/2` and `/users`
- **Code:** `a285a432`

**Aim:** every page type opens with its data for a signed-in user who is no admin; for most pages this is the only such visit.

**Steps:**

1. Collect the API requests that fail, and open the page: its own marker element is shown.
2. Wait until no progress bar is left and the network is quiet: no API request failed (most pages show their marker even without data).
