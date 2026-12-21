# name search and origin chips filter in the URL; columns sort; Tyhjennä clears

- **Spec:** `tests/admin/awards-new.spec.ts`
- **Page:** `/awards`
- **Role:** admin
- **Data:** none of its own
- **Checks:** name search, origin chips, column sorting, URL state, reload, clearing
- **Code:** `f5c6185f`

**Aim:** the list can be narrowed and sorted, and the view is kept.

**Steps:**

1. Search "hugo": the rows and the URL follow.
2. Choose *Kotimaiset*: only domestic awards and one heading.
3. Sort by winners: the award with the most is first. Sort by years: kept after a reload.
4. *Tyhjennä*: the URL is `/awards`.
