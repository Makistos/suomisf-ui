# Le Guin: a book and a magazine in one list, the Hugo in the record, no translations table

- **Spec:** `tests/admin/short-new.spec.ts`
- **Page:** `/shorts/:id`
- **Role:** admin
- **Data:** story 1028 (Le Guin, Jotka Omelasista poistuvat)
- **Checks:** book and magazine in one list, award in the facts, no table for a single translation
- **Code:** `ed30e41b`

**Aim:** a story published in a book and a magazine shows both, and its award.

**Steps:**

1. *Julkaistu* has a book and a magazine; the magazine's row links to the issue.
2. The facts have *Hugo 1974, paras novelli* with a link to the award.
3. There is no table of translations and no note.
