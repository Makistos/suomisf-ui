# grouping lives in the URL, survives reload and back, and the next work opens with it

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id?ryhmittely=…`
- **Role:** admin
- **Data:** works 1514 and 3984
- **Checks:** grouping, URL state, reload, Back, remembered for the next work
- **Code:** `ea1a52fe`

**Aim:** the reader's choice of grouping is kept.

**Steps:**

1. Choose *Kaikki*: 20 rows, also after a reload and when coming back from another work.
2. Choose *Laitoksittain* and open another work: the same choice.
