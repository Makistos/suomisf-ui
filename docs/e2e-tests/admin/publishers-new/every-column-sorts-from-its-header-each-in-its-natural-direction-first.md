# every column sorts from its header, each in its natural direction first, empty years last

- **Spec:** `tests/admin/publishers-new.spec.ts`
- **Page:** `/publishers`
- **Role:** admin
- **Data:** none of its own
- **Checks:** sorting by every column, direction, empty publishers last, URL state
- **Code:** `fdac47e1`

**Aim:** the list can be sorted by each column both ways.

**Steps:**

1. Sort by printings: the biggest is first; click again: rising. Those without printings stay last.
2. Sort by years: the oldest is first. Sort by name: a plain URL; click again: falling order.
