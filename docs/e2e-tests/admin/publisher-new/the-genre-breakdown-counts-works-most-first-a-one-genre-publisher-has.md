# the genre breakdown counts works, most first; a one-genre publisher has none

- **Spec:** `tests/admin/publisher-new.spec.ts`
- **Page:** `/publishers/:id`
- **Role:** admin
- **Data:** publisher 387 (WSOY) and 85 (one genre at most)
- **Checks:** genres from the API, six biggest first, rest on request, no genres for one
- **Code:** `854fe219`

**Aim:** the reader sees what the publisher's books are.

**Steps:**

1. The side has the six biggest genres; the button opens all, the counts fall and none is over the number of works.
2. The button closes them. The publisher with one genre has no such part.
