# story filters: its own author and year; a genre it lacks drops it

- **Spec:** `tests/admin/adaptation-story.spec.ts`
- **Group:** Sovitukset page
- **Page:** `/sovitukset?kirjailija=…`, `?teosvuosi=…`, `?ohjaaja=…`
- **Role:** visitor
- **Data:** story 935's film
- **Checks:** author, year, genre and director filters on a story
- **Code:** `5aa6da6b`

**Aim:** the filters treat a story by its own data.

**Steps:**

1. Open the page with its author, its year and the film's director: the story is there each time.
2. With other years, or a genre it lacks, it isn't.
