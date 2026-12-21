# a publisher heatmap cell lists that publisher's works

- **Spec:** `tests/anon/stats-filters.spec.ts`
- **Page:** `/stats?tab=julkaisut`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** heatmap cell opens a list of works
- **Code:** `b165b456`

**Aim:** a number in the publisher heatmap leads to the works behind it.

**Steps:**

1. Click the first cell of *Kustantajat vuosikymmenittäin* that has works.
2. A dialog lists the publisher's first printings with links to the works.
