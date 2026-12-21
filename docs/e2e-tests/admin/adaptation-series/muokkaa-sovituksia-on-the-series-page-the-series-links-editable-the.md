# Muokkaa sovituksia on the series page: the series' links editable, the works showing it counted

- **Spec:** `tests/admin/adaptation-series.spec.ts`
- **Group:** series page
- **Page:** `/bookseries/:id`, adaptations dialog
- **Role:** admin
- **Data:** series 375; nothing is saved
- **Checks:** links and details can be edited, note on works that show it, removal's question, axe in the dialog
- **Code:** `7d705347`

**Aim:** the series' adaptation is edited on the series' own page.

**Steps:**

1. *Muokkaa sovituksia*: the film's two links and its title can be changed, and the card tells how many works show it.
2. *Poista sovitus*: the question is about the series and offers to remove its tag. Cancel.
