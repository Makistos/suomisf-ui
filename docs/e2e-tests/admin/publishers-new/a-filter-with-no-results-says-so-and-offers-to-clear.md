# a filter with no results says so and offers to clear

- **Spec:** `tests/admin/publishers-new.spec.ts`
- **Page:** `/publishers?nimi=…`
- **Role:** admin
- **Data:** none of its own
- **Checks:** empty search message, clearing
- **Code:** `406ac702`

**Aim:** a search that finds nothing helps the reader on.

**Steps:**

1. Open a search without matches: the page says so. *Tyhjennä rajaukset* brings the rows.
