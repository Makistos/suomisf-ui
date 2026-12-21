# Lisää sovitus given a book item offers its films and series; without any only the refusal

- **Spec:** `tests/admin/adaptation-add.spec.ts`
- **Page:** `/works/:id`, new adaptation dialog
- **Role:** admin
- **Data:** work 5332; the API's answers are made up
- **Checks:** refused book item offers its films, choosing one, request's content
- **Code:** `1ed1aed0`

**Aim:** the id of the book leads to its films and series.

**Steps:**

1. Fetch an item without films: only the refusal.
2. Fetch the book's item: two suggestions. Choose the first: its id and preview are shown.
3. *Tallenna* saves the chosen one.
