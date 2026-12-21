# a TMDb link saved in the work form shows in the section at once, and goes with the link

- **Spec:** `tests/anon/adaptations.spec.ts`
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** work 4281 (Ruohometsän kansa, tagged elokuva, no links); adds and removes a link
- **Checks:** link saved in the work form, section refreshed without a reload
- **Code:** `e70d709d`

**Aim:** the Sovitukset section follows the work's links at once.

**Steps:**

1. Open work 4281: no section.
2. SpeedDial › *Muokkaa*: add a TMDb address and save. The section appears with a line whose details haven't been read.
3. Open the form again, remove the link and save: the section is gone.
