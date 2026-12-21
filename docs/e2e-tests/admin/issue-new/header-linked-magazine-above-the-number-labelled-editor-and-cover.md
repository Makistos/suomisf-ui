# header: linked magazine above the number, labelled editor and cover artist, pages and size, crumbs

- **Spec:** `tests/admin/issue-new.spec.ts`
- **Page:** `/issues/:id`
- **Role:** admin
- **Data:** issue 767 (Tähtivaeltaja 2 / 2000)
- **Checks:** header facts from the API, linked magazine and editor, cover, breadcrumbs
- **Code:** `c3e5927e`

**Aim:** the page tells which issue this is and who made it.

**Steps:**

1. Open the issue: the number, and links to the magazine above it and in the breadcrumbs.
2. The editor is a link; the cover artist, pages and size are named; the cover is shown.
