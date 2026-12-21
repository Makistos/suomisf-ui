# a genre in Genret filters the books, one at a time; a second click or the chip clears it (#99)

- **Spec:** `tests/admin/bookseries-new.spec.ts`
- **Page:** `/bookseries/:id?genre=…`
- **Role:** admin
- **Data:** series 410 (Tarzan)
- **Checks:** genre filter from the side, one at a time, total from the API, URL state, clearing by a second click and by the chip
- **Code:** `8d289fa3`

**Aim:** a genre in the side shows only its books (#99).

**Steps:**

1. Click *Science Fiction*: the URL, the count and the rows follow the API's answer.
2. Click *Fantasia*: it replaces the first. Click it again: no genre.
3. Choose a genre once more and clear it with the chip.
