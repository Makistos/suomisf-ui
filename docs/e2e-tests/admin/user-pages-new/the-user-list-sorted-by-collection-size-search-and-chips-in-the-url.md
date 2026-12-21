# the user list: sorted by collection size, search and chips in the URL, "–" for empty counts

- **Spec:** `tests/admin/user-pages-new.spec.ts`
- **Page:** `/users`
- **Role:** admin
- **Data:** none of its own
- **Checks:** sorted by collection size, admin chip, name search, URL state, empty counts as a dash
- **Code:** `10a7ff77`

**Aim:** an admin finds a user and sees how much each has.

**Steps:**

1. Open the page: the largest collection is first and empty counts are "–".
2. Choose *Ylläpitäjät*: only admins. Search "test": the URL follows and the row links to the profile.
