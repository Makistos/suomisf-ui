# statistics: pages per person from the owned printings or the read works, every control

- **Spec:** `tests/admin/user-pages-new.spec.ts`
- **Page:** `/users/:id?nakyma=tilastot`
- **Role:** admin
- **Data:** user 2; the API's answers for read works are made up
- **Checks:** pages per person, smallest number of works, sorting, roles, read works from their own source
- **Code:** `5c1f2b22`

**Aim:** the user sees whose books take up most pages, in the collection and among the read ones.

**Steps:**

1. The card starts from one work, the most pages first, with linked people.
2. Raise and lower the smallest number of works; sort by the average.
3. Choose translators, editors and authors: the column follows, and translators have a note.
4. Open *Luetut*: the card's rows and text are about read works.
