# sorting by Teoksia shows the most prolific first; every header sorts both ways, in the URL

- **Spec:** `tests/admin/people-new.spec.ts`
- **Page:** `/people`
- **Role:** admin
- **Data:** none of its own
- **Checks:** sorting by every column, direction, URL state, reload
- **Code:** `156ee121`

**Aim:** the list can be sorted by each column both ways.

**Steps:**

1. Sort by works: the counts fall and the first is over 50.
2. Click each of the other headers: the URL follows.
3. Click the name again: falling order, also after a reload.
