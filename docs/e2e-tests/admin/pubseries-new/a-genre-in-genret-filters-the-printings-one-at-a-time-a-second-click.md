# a genre in Genret filters the printings, one at a time; a second click or the chip clears it (#99)

- **Spec:** `tests/admin/pubseries-new.spec.ts`
- **Page:** `/pubseries/:id?genre=…`
- **Role:** admin
- **Data:** series 180
- **Checks:** genre filter from the side, one at a time, total from the API, URL state, clearing by a second click and by the chip
- **Code:** `fc1f6156`

**Aim:** a genre in the side shows only its books (#99).

**Steps:**

1. Click *Fantasia*: the URL, the count and the rows follow the API's answer.
2. Click *Kokoelma*: it replaces the first. Click it again: no genre.
3. Open the full list of genres and choose the last one: it stays in view when the list is folded. The chip clears it.
