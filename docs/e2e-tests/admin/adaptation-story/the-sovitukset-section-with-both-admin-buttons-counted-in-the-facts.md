# the Sovitukset section with both admin buttons, counted in the facts

- **Spec:** `tests/admin/adaptation-story.spec.ts`
- **Group:** story page
- **Page:** `/shorts/:id`
- **Role:** admin
- **Data:** story 935 (Rita Hayworth ja Shawshankin vankila)
- **Checks:** adaptation listed with its links, counted in the facts, admin buttons, link list without adaptation links, axe
- **Code:** `983d259e`

**Aim:** a film based on a story is shown on the story's page.

**Steps:**

1. Open the story: the film with its director, year and links, without a note on where it comes from.
2. The facts have *1 sovitus* with a link to the section, and the film's links aren't repeated there.
3. Both admin buttons are there. Scan the page with axe: no violations.
