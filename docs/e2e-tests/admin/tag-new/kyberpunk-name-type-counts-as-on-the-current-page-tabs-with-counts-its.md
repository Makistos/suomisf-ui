# kyberpunk: name, type, counts as on the current page, tabs with counts, its group in the crumbs

- **Spec:** `tests/admin/tag-new.spec.ts`
- **Page:** `/tags/:id`
- **Role:** admin
- **Data:** tag 303 (kyberpunk)
- **Checks:** header facts from the API, tabs with counts, breadcrumbs, all works listed
- **Code:** `2b041371`

**Aim:** the page tells what the tag is and how much it covers.

**Steps:**

1. Open the tag: name, type, and the numbers of works, stories and articles.
2. The tabs have the same numbers; the breadcrumbs lead to the tag's group.
3. The list has all the tag's works.
