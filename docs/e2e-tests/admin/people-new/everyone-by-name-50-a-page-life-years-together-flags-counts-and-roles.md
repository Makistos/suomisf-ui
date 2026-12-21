# everyone by name, 50 a page; life years together, flags, counts and roles; an admin sees the nameless record

- **Spec:** `tests/admin/people-new.spec.ts`
- **Page:** `/people`
- **Role:** admin
- **Data:** Stephen King
- **Checks:** totals from the API, 50 rows a page, row's life years, flag, counts and roles, nameless record for an admin
- **Code:** `36d29017`

**Aim:** the list has everyone and tells the main facts of each.

**Steps:**

1. Open the page: the total is the API's, 50 rows and the columns *Teoksia* and *Novelleja*.
2. An admin sees a person without a name with the record's id, when there is one.
3. Search King: the row has the birth year, a flag, the role and a link.
