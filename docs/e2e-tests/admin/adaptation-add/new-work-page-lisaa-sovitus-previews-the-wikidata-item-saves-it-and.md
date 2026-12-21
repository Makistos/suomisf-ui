# new work page: Lisää sovitus previews the Wikidata item, saves it and refreshes the section

- **Spec:** `tests/admin/adaptation-add.spec.ts`
- **Page:** `/works/:id`, new adaptation dialog
- **Role:** admin
- **Data:** work 5332 (Dyyni); the API's answers are made up
- **Checks:** preview by Wikidata id, links and tag to add, saving, list read again, request's content
- **Code:** `cc6c6b01`

**Aim:** an admin can add a film from Wikidata after seeing what it brings.

**Steps:**

1. *Lisää sovitus*: type the id and *Hae*: the preview has the titles, type, year, director, links and the tag to be added. Nothing is saved yet.
2. *Tallenna*: the dialog closes, the request saves and the page reads its adaptations again.
