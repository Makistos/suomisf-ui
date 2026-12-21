# an old link with a year still filters the list, and the year can be cleared

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id?vuosi=…`
- **Role:** admin
- **Data:** person 2435
- **Checks:** old link with a year, clearing
- **Code:** `e4662988`

**Aim:** links made with the removed timeline still work.

**Steps:**

1. Open a link with the year 1984: some of the 29 books. *Poista vuosirajaus*: all, and the year is gone from the URL.
