# on a phone the page fits and the rows wrap

- **Spec:** `tests/admin/publisher-new.spec.ts`
- **Page:** `/publishers/:id`
- **Role:** admin
- **Data:** publisher 387, year 1976
- **Checks:** no sideways scroll on a phone in the list, the covers and the series
- **Code:** `d733093d`

**Aim:** every view of the page fits a phone.

**Steps:**

1. At 390 px wide open the list, *Kannet* and *Sarjat*: none scrolls sideways, and the series have no header row.
