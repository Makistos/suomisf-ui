# Lisää sovitus on the series page: a book item's film offered and previewed with a click

- **Spec:** `tests/admin/adaptation-series.spec.ts`
- **Group:** series page
- **Page:** `/bookseries/:id`, new adaptation dialog
- **Role:** admin
- **Data:** series 375; the API's answers are made up
- **Checks:** refused book item offers its films, choosing one, request's content
- **Code:** `ba20ee13`

**Aim:** the id of the books leads to the film.

**Steps:**

1. Fetch the books' item: one suggestion. Click it: its id and preview are shown, and nothing is saved.
