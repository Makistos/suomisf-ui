# cards are rules, not boxes; the charts keep their table views

- **Spec:** `tests/admin/stats-new.spec.ts`
- **Page:** `/stats?tab=julkaisut`
- **Role:** admin
- **Data:** none of its own
- **Checks:** card style, data table under a chart
- **Code:** `a24ec5db`

**Aim:** the cards have the site's look and every chart can be read as a table.

**Steps:**

1. The first card has no shadow and a 2 px line on top.
2. *Näytä data* opens the chart's table.
