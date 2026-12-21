# Lisää sovitus on the story previews the tag, saves to the story and refreshes the section

- **Spec:** `tests/admin/adaptation-story.spec.ts`
- **Group:** story page
- **Page:** `/shorts/:id`, new adaptation dialog
- **Role:** admin
- **Data:** story 935; the API's answers are made up
- **Checks:** preview by Wikidata id, existing adaptation, link and tag to add, saving, list read again, request's content, axe in the dialog
- **Code:** `fab5486e`

**Aim:** an admin can complete a story's film from Wikidata.

**Steps:**

1. *Lisää sovitus*: the help is about the story. Fetch the id: the preview says the film is already there and lists the missing link and tag.
2. *Tallenna*: the dialog closes, the request saves and the page reads its adaptations again.
