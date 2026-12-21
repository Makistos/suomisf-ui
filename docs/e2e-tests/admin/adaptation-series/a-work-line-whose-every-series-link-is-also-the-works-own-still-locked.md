# a work line whose every series link is also the work's own: still locked as the series' film

- **Spec:** `tests/admin/adaptation-series.spec.ts`
- **Group:** work pages
- **Page:** `/works/:id`, adaptations dialog
- **Role:** admin
- **Data:** work 5250; the edit data's second link is left out by the test
- **Checks:** series' links and details locked
- **Code:** `987bdbb6`

**Aim:** the film is still the series' when the work has all of the series' links itself.

**Steps:**

1. *Muokkaa*: the link is the series', the work's copy can be removed and the titles are locked.
