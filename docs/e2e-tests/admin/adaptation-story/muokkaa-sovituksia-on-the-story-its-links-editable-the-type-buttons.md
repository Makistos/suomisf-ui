# Muokkaa sovituksia on the story: its links editable, the type buttons, the remove confirmation

- **Spec:** `tests/admin/adaptation-story.spec.ts`
- **Group:** story page
- **Page:** `/shorts/:id`, adaptations dialog
- **Role:** admin
- **Data:** story 935; nothing is saved
- **Checks:** links and details can be edited, field by type, no note on shared adaptations, removal's question, axe in the dialog
- **Code:** `80059c25`

**Aim:** the story's adaptation is edited on the story's own page.

**Steps:**

1. *Muokkaa sovituksia*: the two links and the title can be changed; there is no note about other works.
2. Choose TV series: *Käynnissä* appears. Choose film again.
3. *Poista sovitus*: the question is about the story and its collections; its tag box can be unticked. Cancel.
