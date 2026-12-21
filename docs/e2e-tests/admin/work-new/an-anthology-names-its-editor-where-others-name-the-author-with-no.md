# an anthology names its editor where others name the author, with no Toimittanut row; a work with an author keeps the row

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** works 391 (edited, no author) and 50 (author and editor)
- **Checks:** editor in the author's place, no repeated row
- **Code:** `b6e8bc58`

**Aim:** an anthology is under its editor.

**Steps:**

1. The first names its editor with *(toim.)* and a link, and has no editor's row.
2. The second names its author and has the editor's row.
