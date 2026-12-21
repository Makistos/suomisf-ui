# every column sorts; by issue count the biggest first, magazines without issues last

- **Spec:** `tests/admin/magazines-new.spec.ts`
- **Page:** `/magazines`
- **Role:** admin
- **Data:** none of its own
- **Checks:** sorting by every column, direction, URL state
- **Code:** `03ae9879`

**Aim:** the list can be sorted by each column.

**Steps:**

1. Sort by issue count: the biggest is first and magazines without issues last. Click again: rising order.
2. Sort by years, type and name: each is in the URL or marked on the column.
