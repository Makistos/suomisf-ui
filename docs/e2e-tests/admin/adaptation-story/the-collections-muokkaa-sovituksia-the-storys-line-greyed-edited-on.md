# the collection's Muokkaa sovituksia: the story's line greyed, edited on the story page

- **Spec:** `tests/admin/adaptation-story.spec.ts`
- **Group:** collection page
- **Page:** `/works/:id`, adaptations dialog
- **Role:** admin
- **Data:** work 3658
- **Checks:** nothing to edit, link to the story's page, axe in the dialog
- **Code:** `b9b5c8f9`

**Aim:** a film that is the story's is edited on the story's page.

**Steps:**

1. *Muokkaa sovituksia*: the film is greyed and has no *Muokkaa*, only a link to the story.
2. Click the link: the story's page opens.
