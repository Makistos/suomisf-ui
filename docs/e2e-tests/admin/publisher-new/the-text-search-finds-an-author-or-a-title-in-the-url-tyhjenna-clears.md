# the text search finds an author or a title, in the URL; Tyhjennä clears

- **Spec:** `tests/admin/publisher-new.spec.ts`
- **Page:** `/publishers/:id?haku=…`
- **Role:** admin
- **Data:** publisher 387; searches "le guin" and "pimeyden"
- **Checks:** author or title search, URL state, clearing
- **Code:** `a23c2aa6`

**Aim:** a book is found among the publisher's by author or title.

**Steps:**

1. Search "le guin": every author fits and the count tells how many of all.
2. Search "pimeyden": the book is there. *Tyhjennä*: all printings.
