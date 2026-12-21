# Lisää sovitus on the series page previews, saves to the series and refreshes the section

- **Spec:** `tests/admin/adaptation-series.spec.ts`
- **Group:** series page
- **Page:** `/bookseries/:id`, new adaptation dialog
- **Role:** admin
- **Data:** series 375; the API's answers are made up
- **Checks:** preview by Wikidata id, link and tag to add, saving, list read again, request's content, axe in the dialog
- **Code:** `02f92bf5`

**Aim:** an admin can add a TV series to a book series from Wikidata.

**Steps:**

1. *Lisää sovitus*: the help is about the book series. Fetch the id: the preview has the link and the tag to be added.
2. *Tallenna*: the dialog closes, the request saves and the page reads its adaptations again.
