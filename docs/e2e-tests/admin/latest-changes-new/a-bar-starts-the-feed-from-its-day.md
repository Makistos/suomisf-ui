# a bar starts the feed from its day

- **Spec:** `tests/admin/latest-changes-new.spec.ts`
- **Page:** `/changes`
- **Role:** admin
- **Data:** none of its own
- **Checks:** day bar moves the feed
- **Code:** `e24e0355`

**Aim:** a day in the bars leads to that day's changes.

**Steps:**

1. Click the last bar that has changes: its name tells the number of changes.
2. If the feed starts again from that day (`alkaen` in the URL), it has days.
