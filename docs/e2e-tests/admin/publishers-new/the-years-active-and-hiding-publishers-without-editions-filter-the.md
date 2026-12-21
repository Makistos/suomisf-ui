# the years active and hiding publishers without editions filter the list and land in the URL

- **Spec:** `tests/admin/publishers-new.spec.ts`
- **Page:** `/publishers`
- **Role:** admin
- **Data:** none of its own
- **Checks:** years active filter, empty publishers hidden, URL state, Back
- **Code:** `e2179efa`

**Aim:** the list can be limited to those that published at a given time.

**Steps:**

1. Tick *Piilota ilman painoksia*: that many rows fewer. Untick it.
2. Give the years 1900–1930: only those active then. Go back: all rows and empty fields.
