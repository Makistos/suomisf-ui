# the story row under its author, with its collections, sorted with the works by title

- **Spec:** `tests/admin/adaptation-story.spec.ts`
- **Group:** Sovitukset page
- **Page:** `/sovitukset`
- **Role:** visitor
- **Data:** story 935's film
- **Checks:** row for a story, icon instead of a cover, collections linked, author's titles in order, no row for the collection
- **Code:** `dbf154af`

**Aim:** a film of a story is listed under the story, among its author's works.

**Steps:**

1. Open the page: one story row with its link, year, type, collection and film.
2. It has a page icon instead of a cover.
3. It is under Stephen King after *Hohto*, and the collection has no row.
