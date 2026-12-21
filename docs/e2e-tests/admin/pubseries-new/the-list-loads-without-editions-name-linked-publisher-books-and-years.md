# the list loads without editions: name, linked publisher, books and years; trimmed names

- **Spec:** `tests/admin/pubseries-new.spec.ts`
- **Page:** `/pubseries`
- **Role:** admin
- **Data:** series 180 (Sci-fi -sarja)
- **Checks:** all series listed from the API, row's publisher, books and years, names without stray spaces, light request
- **Code:** `9c54a1fb`

**Aim:** the list tells the main facts of every publisher series without loading their books.

**Steps:**

1. Open the page: as many rows as in the API's answer, which has no book lists.
2. Sci-fi -sarja has its linked publisher WSOY, 55 books and the years 1974–1996.
3. No name has a space at its ends.
