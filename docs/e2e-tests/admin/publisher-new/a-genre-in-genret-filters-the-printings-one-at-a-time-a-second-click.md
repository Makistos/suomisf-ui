# a genre in Genret filters the printings, one at a time; a second click or Tyhjennä clears it (#90)

- **Spec:** `tests/admin/publisher-new.spec.ts`
- **Page:** `/publishers/:id?genre=…`
- **Role:** admin
- **Data:** publisher 387
- **Checks:** genre filter from the side, one at a time, total from the API, URL state, clearing by a second click and by *Tyhjennä*
- **Code:** `828de106`

**Aim:** a genre in the side shows only its printings (#90).

**Steps:**

1. In the series tab click *Science Fiction*: the printings open, and the URL, the count and the rows follow the API's answer.
2. Click *Fantasia*: it replaces the first. Click it again: no genre.
3. Open the full list of genres and choose the last one: it stays in view when the list is folded. *Tyhjennä* clears it.
