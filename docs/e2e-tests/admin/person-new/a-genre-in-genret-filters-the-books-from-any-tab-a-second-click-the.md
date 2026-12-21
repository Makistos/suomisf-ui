# a genre in Genret filters the books, from any tab; a second click, the chip or Tyhjennä clears it (#99)

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id?genre=…`
- **Role:** admin
- **Data:** person 2435
- **Checks:** genre filter from the side, one at a time, URL state, clearing by a second click, by the chip and by *Tyhjennä*
- **Code:** `5a496773`

**Aim:** a genre in the side shows only its books, from any tab (#99).

**Steps:**

1. In the stories tab click *Science Fiction*: the books open, every row has the genre and the chip names it.
2. Click *Fantasia*: it replaces the first. Click it again: no genre.
3. Choose a genre and clear it with the chip, then with *Tyhjennä*.
