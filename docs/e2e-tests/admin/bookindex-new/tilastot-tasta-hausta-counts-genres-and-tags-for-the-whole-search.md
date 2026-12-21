# "Tilastot tästä hausta" counts genres and tags for the whole search, follows the filters and stays in the URL

- **Spec:** `tests/admin/bookindex-new.spec.ts`
- **Page:** `/bookindex?tilastot=1`
- **Role:** admin
- **Data:** Le Guin
- **Checks:** statistics panel from the API over the whole search, follows the filters, URL state, reload, clearing, linked tags
- **Code:** `affcc61d`

**Aim:** the reader sees what the found books are about.

**Steps:**

1. *Tilastot tästä hausta*: the API is asked for the whole search, and the genres and tags are its answer.
2. Choose a genre: the numbers are counted again. Reload: still open.
3. *Tyhjennä* keeps the statistics open; *Piilota tilastot* closes them.
