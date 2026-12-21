# on a phone the rows are cards without the bar, they fit, and the sort select sorts

- **Spec:** `tests/admin/publishers-new.spec.ts`
- **Page:** `/publishers`
- **Role:** admin
- **Data:** none of its own
- **Checks:** phone cards with a sort list, no sideways scroll on a phone, URL state
- **Code:** `f77e6207`

**Aim:** the list can be read and sorted on a phone.

**Steps:**

1. At 390 px wide the rows are cards without header and bars, and the page does not scroll sideways.
2. Choose *Uusimmat ensin*: the URL follows and those without printings are last.
