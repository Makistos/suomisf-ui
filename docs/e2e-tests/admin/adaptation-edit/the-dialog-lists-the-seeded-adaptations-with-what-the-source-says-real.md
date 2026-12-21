# the dialog lists the seeded adaptations with what the source says (real backend)

- **Spec:** `tests/admin/adaptation-edit.spec.ts`
- **Page:** `/works/:id`, adaptations dialog
- **Role:** admin
- **Data:** work 5332 (Dyyni) with its two copied adaptations
- **Checks:** adaptations from the real backend, source's data shown, note on shared adaptations, axe in the dialog
- **Code:** `cce6fd6d`

**Aim:** the dialog shows what is saved and where it comes from.

**Steps:**

1. *Muokkaa sovituksia*: the film and the series are listed.
2. Open the film: it names the source's director and says the change shows on three works.
3. Scan the dialog with axe: no violations.
