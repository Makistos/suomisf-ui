# list filters and sorts live in the URL and survive reload

- **Spec:** `tests/admin/pubseries-new.spec.ts`
- **Page:** `/pubseries`
- **Role:** admin
- **Data:** searches "wsoy" and "sci"
- **Checks:** name and publisher search, sorting, URL state, reload, clearing
- **Code:** `51dda31c`

**Aim:** the list can be narrowed and sorted, and the view is kept.

**Steps:**

1. Search the publisher "wsoy", then the name "sci": the rows and the URL follow, also after a reload.
2. *Tyhjennä*, then sort by books: the counts fall. Sort by years: rising.
