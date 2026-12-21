# user menu opens the user list, which links to user pages

- **Spec:** `tests/user/users-list.spec.ts`
- **Page:** `/users`, `/users/:id`
- **Role:** user
- **Data:** Test User, Test Admin
- **Checks:** menu entry, columns, admin mark, name search, link to a profile
- **Code:** `3ae9df57`

**Aim:** a signed-in user finds other users and their pages.

**Steps:**

1. Choose *Käyttäjät* in the user menu: the list has the columns name, collection, wishlist and read.
2. Test Admin is marked as an admin, Test User is not.
3. Search for "Test Admin": Test User is not listed. Clear the search.
4. Click Test User: the profile opens. There were no page errors.
