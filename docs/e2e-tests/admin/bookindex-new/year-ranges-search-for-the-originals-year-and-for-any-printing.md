# year ranges search for the original's year and for any printing

- **Spec:** `tests/admin/bookindex-new.spec.ts`
- **Page:** `/bookindex`
- **Role:** admin
- **Data:** none of its own
- **Checks:** year ranges of the original and of the printing, URL state
- **Code:** `a52a5c0f`

**Aim:** books can be found by when they were written or printed.

**Steps:**

1. Give the original's years 1960–1969 and search: every year fits, and the count names them.
2. Give the printing's first year: it is in the URL.
