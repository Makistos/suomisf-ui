# lists only non-fiction, one page from the server, with no type filter

- **Spec:** `tests/admin/nonfiction-new.spec.ts`
- **Page:** `/nonfiction`
- **Role:** admin
- **Data:** none of its own
- **Checks:** only non-fiction, total from the API, no type filter, 200 rows a page
- **Code:** `141b63d8`

**Aim:** the page is the book index with the type fixed to non-fiction.

**Steps:**

1. Open the page with `tyyppi=romaani`: the API is asked for non-fiction anyway.
2. The heading, the introduction and the total are right, and every work is non-fiction.
3. There are no type chips and nothing to clear; the page has at most 200 rows.
