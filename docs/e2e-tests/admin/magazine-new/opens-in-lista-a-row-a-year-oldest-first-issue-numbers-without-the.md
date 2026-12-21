# opens in Lista: a row a year, oldest first, issue numbers without the year, each a link with its full name

- **Spec:** `tests/admin/magazine-new.spec.ts`
- **Page:** `/magazines/:id`
- **Role:** admin
- **Data:** magazine 47 (Tähtivaeltaja)
- **Checks:** list view by default, one row a year, issue links with full names, all issues listed
- **Code:** `8daf21cf`

**Aim:** every issue is found by its year and number.

**Steps:**

1. The page opens in *Lista*; the first row is 1984 with its issues.
2. The first link is "2" with the full name in its title; the double issue 3B of 1985 is there.
3. There are as many links as issues.
