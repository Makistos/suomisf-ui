# a link added in the story form shows on the story page; the adaptation links stay out of the list

- **Spec:** `tests/admin/adaptation-story.spec.ts`
- **Group:** story page
- **Page:** `/shorts/:id`, story form
- **Role:** admin
- **Data:** story 935; adds a link and removes it
- **Checks:** link added and removed in the form, site field's list, ordinary links apart from adaptation links
- **Code:** `00f32f8f`

**Aim:** an ordinary link of a story is shown among its facts, an adaptation link isn't.

**Steps:**

1. *Muokkaa*: the form lists the two adaptation links. Add a third link, pick a site from the list and type another. Save.
2. The facts have the new link but not the film's; the film's line is unchanged.
3. Remove the link in the form: it is gone from the page.
