# a writer behind a shared pen name gets only their own books under it (Cherith Baldry, Erin Hunter)

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id?tekija=…`
- **Role:** admin
- **Data:** person 2054 (Cherith Baldry), one of the Erin Hunter writers
- **Checks:** only own books under a shared pen name
- **Code:** `bea1926d`

**Aim:** a writer doesn't get the others' books of a shared name.

**Steps:**

1. Open the person with the shared name chosen: their own book is there, Kate Cary's isn't.
2. The tab's count is below the shared name's 94.
