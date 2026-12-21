# the work page has a Sovitukset section with the lines, only when there are any

- **Spec:** `tests/anon/adaptations.spec.ts`
- **Page:** `/works/:id`
- **Role:** visitor
- **Data:** works 2949 (Dyyni), 3653 (Hohto) and 4470 (tagged elokuva, no links)
- **Checks:** Sovitukset section on the work page, section absent without adaptations
- **Code:** `63cb3b34`

**Aim:** a work page shows its adaptations, and no empty section.

**Steps:**

1. Work 2949: the section has the 1984 film, the TMDb credit and *Kaikki sovitukset →* to `/sovitukset`.
2. Work 3653: the section has the film and the IMDb-only line.
3. Work 4470: the page is there without the section.
