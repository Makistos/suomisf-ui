# an edited book links its editor, on the group heading and on the row

- **Spec:** `tests/admin/bookindex-new.spec.ts`
- **Page:** `/bookindex?nimi=…`
- **Role:** admin
- **Data:** Tuhansien zombien maa (edited)
- **Checks:** editor marked and linked, grouped and not
- **Code:** `5b51f169`

**Aim:** an edited book is under its editor.

**Steps:**

1. The heading has the editor with *(toim.)* and a link; so has the row when the list isn't grouped.
