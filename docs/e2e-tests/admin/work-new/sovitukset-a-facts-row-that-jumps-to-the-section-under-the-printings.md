# Sovitukset: a facts row that jumps to the section under the printings; nothing without adaptations

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** works 5332 (Dyyni, two adaptations) and 4470 (none)
- **Checks:** adaptations listed under the printings, counted in the facts, nothing without adaptations
- **Code:** `da55f7b0`

**Aim:** a work's films and series are on its page.

**Steps:**

1. The facts have *2 sovitusta*, which jumps to the section under the printings. It has the film and the series, and names its source.
2. The other work has neither the fact nor the section.
