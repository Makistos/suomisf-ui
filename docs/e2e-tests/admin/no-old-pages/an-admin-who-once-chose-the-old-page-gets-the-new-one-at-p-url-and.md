# an admin who once chose the old page gets the new one at ${p.url}, and Shift+U keeps it

- **Spec:** `tests/admin/no-old-pages.spec.ts`
- **Page:** every page type, see Cases
- **Role:** admin
- **Data:** none of its own
- **Checks:** the page's marker is shown with an old choice stored, Shift+U does nothing
- **Cases:** the 27 addresses of `NEW_UI_PAGES` (`tests/fixtures/new-ui-pages.ts`), and `/users/2`, `/users` and `/admin`
- **Code:** `639163ef`

**Aim:** the removed old pages can't come back through a choice left in the browser.

**Steps:**

1. Store the old "vanha" choice for the page and open it: the new page's marker is shown.
2. Press Shift+U and wait: the page stays.
