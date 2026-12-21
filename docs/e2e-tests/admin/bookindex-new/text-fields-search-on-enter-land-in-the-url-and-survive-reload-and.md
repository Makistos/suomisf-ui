# text fields search on Enter, land in the URL and survive reload and back

- **Spec:** `tests/admin/bookindex-new.spec.ts`
- **Page:** `/bookindex?tekija=…`
- **Role:** admin
- **Data:** Le Guin
- **Checks:** author search on Enter, URL state, reload, Back, row's original title, series, printings and links, no covers
- **Code:** `9a94697e`

**Aim:** an author's books are found with their printings, one line each.

**Steps:**

1. Search the author: 20 or more works, and the count tells the search.
2. *Pimeyden vasen käsi* has its original title, series, first printing with translator, publisher and series, and the two later printings on their own lines.
3. A work with one printing has one line, and there are no covers.
4. Reload: the search is kept. Go back: it is gone.
