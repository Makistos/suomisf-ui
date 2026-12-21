# a visitor gets the page at ${p.url}

- **Spec:** `tests/anon/new-ui-default.spec.ts`
- **Page:** every page type, see Cases
- **Role:** visitor
- **Data:** none of its own
- **Checks:** the page's marker is shown
- **Cases:** the 27 addresses of `NEW_UI_PAGES` (`tests/fixtures/new-ui-pages.ts`), one per page type
- **Code:** `c5d364b0`

**Aim:** every page type renders for a visitor.

**Steps:**

1. Open the page: its own marker element is shown.
