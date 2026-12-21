# work page ${workId}: the series' line once, "Kirjasarjan sovitus", counted in the facts

- **Spec:** `tests/admin/adaptation-series.spec.ts`
- **Group:** work pages
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** series 375's film
- **Checks:** series' adaptation on a work, note with a link to the series, counted in the facts, admin button
- **Cases:** work 5250 (Haltijakirja, which also links the film itself) and work 5252 (Lammenneidon laulu, in a subseries)
- **Code:** `f5d05fa8`

**Aim:** a work shows the film of its series once, and tells it is the series'.

**Steps:**

1. Open the work: one line with the film and *Kirjasarjan sovitus* with a link to the series.
2. The facts have *1 sovitus* with a link to the section.
