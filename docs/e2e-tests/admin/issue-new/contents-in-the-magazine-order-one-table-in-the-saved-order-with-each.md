# contents in the magazine order: one table in the saved order with each type, kept in the URL

- **Spec:** `tests/admin/issue-new.spec.ts`
- **Page:** `/issues/:id?jarjestys=lehti`
- **Role:** admin
- **Data:** issue 767
- **Checks:** contents in the magazine's order, URL state, reload
- **Code:** `6c8a7250`

**Aim:** the contents can also be read in the order they are printed.

**Steps:**

1. Choose *Lehden järjestys*: the URL follows and one table has the stories in the saved order, each with its type.
2. Reload: the same. *Tyypeittäin* brings back the groups.
