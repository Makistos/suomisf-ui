# a user gets the page at ${p.url}

- **Spec:** `tests/user/new-ui-default.spec.ts`
- **Page:** every page type, see Cases
- **Role:** user
- **Data:** none of its own
- **Checks:** the page's marker is shown
- **Cases:** the 27 addresses of `NEW_UI_PAGES` (`tests/fixtures/new-ui-pages.ts`), and `/users/2` and `/users`
- **Code:** `6b1ec403`

**Aim:** every page type renders for a signed-in user.

**Steps:**

1. Open the page: its own marker element is shown.
