# a search with no results says so and offers to clear

- **Spec:** `tests/admin/bookindex-new.spec.ts`
- **Page:** `/bookindex?tekija=…`
- **Role:** admin
- **Data:** none of its own
- **Checks:** empty search message, clearing
- **Code:** `3e6f0ef2`

**Aim:** a search that finds nothing helps the reader on.

**Steps:**

1. Open a search without matches: the page says so. *Tyhjennä rajaukset* brings 200 rows.
