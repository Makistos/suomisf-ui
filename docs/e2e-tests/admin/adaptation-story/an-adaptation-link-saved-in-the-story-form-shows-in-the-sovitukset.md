# an adaptation link saved in the story form shows in the Sovitukset section at once, not among the links

- **Spec:** `tests/admin/adaptation-story.spec.ts`
- **Group:** story page
- **Page:** `/shorts/:id`, story form
- **Role:** admin
- **Data:** story 935; adds a TMDb link and removes it
- **Checks:** adaptation link added in the form, shown without a reload, site picked from the list
- **Code:** `aec16695`

**Aim:** a film's link saved in the story's form shows among the adaptations at once.

**Steps:**

1. *Muokkaa*: add a TMDb link, pick its site from the list and save.
2. Without a reload the section has a second line, whose details aren't fetched yet; the facts don't have the link.
3. Remove the link in the form: one line again.
