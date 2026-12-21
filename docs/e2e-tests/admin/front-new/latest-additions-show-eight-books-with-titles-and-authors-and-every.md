# latest additions show eight books with titles and authors, and every way in links

- **Spec:** `tests/admin/front-new.spec.ts`
- **Page:** `/`
- **Role:** admin
- **Data:** none of its own
- **Checks:** eight newest books, links to all lists, suggestions link
- **Code:** `78308dc9`

**Aim:** the front page leads to the newest books and to every list.

**Steps:**

1. The shelf has eight books, each with a title; *Kaikki lisäykset* leads to `/latest`.
2. There are ten links for browsing, the story index among them.
3. *Aloita kirjaehdotukset* leads to the suggestions in the same window.
