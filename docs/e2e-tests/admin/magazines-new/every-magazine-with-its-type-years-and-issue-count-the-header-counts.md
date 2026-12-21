# every magazine with its type, years and issue count; the header counts the catalogued ones

- **Spec:** `tests/admin/magazines-new.spec.ts`
- **Page:** `/magazines`
- **Role:** admin
- **Data:** magazine 47 and the first one without issues
- **Checks:** totals, row's type, years and issue count from the API, magazine without issues
- **Code:** `bf8e35f6`

**Aim:** the list tells what is catalogued of each magazine.

**Steps:**

1. Open the page: the header counts all and the catalogued magazines, and each has a row.
2. Tähtivaeltaja's row has its type, years, issue count and link.
3. A magazine without issues says they aren't catalogued yet.
