# the profile: facts and tab counts from the API; the collection 25 a page with written-out printings and prices in words

- **Spec:** `tests/admin/user-pages-new.spec.ts`
- **Page:** `/users/:id`
- **Role:** admin
- **Data:** user 2 (a large collection)
- **Checks:** header facts and tab counts from the API, 25 rows a page, columns, price in words, owner's tools absent for others
- **Code:** `854a77b3`

**Aim:** a profile shows the user's collection book by book.

**Steps:**

1. Open the profile: the number of printings and the tabs' counts are the API's.
2. The collection has 25 rows with book, publisher, printing, condition, price and note.
3. The price says which printing it is from. Another user's profile has no note for the owner and no downloads.
