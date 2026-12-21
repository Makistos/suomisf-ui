# on a phone the page fits, the first two fields show and "Lisää rajauksia" opens the rest

- **Spec:** `tests/admin/bookindex-new.spec.ts`
- **Page:** `/bookindex`
- **Role:** admin
- **Data:** none of its own
- **Checks:** folded filters and no sideways scroll on a phone
- **Code:** `9a8107c4`

**Aim:** on a phone the page starts with the main fields.

**Steps:**

1. At 390 px wide author and title show, the rest don't; the page does not scroll sideways.
2. *Lisää rajauksia* opens the rest: still no sideways scroll.
