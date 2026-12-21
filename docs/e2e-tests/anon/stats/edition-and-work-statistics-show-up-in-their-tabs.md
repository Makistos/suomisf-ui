# edition and work statistics show up in their tabs

- **Spec:** `tests/anon/stats.spec.ts`
- **Page:** `/stats?tab=julkaisut`, `?tab=sisalto`, `?tab=kirjat`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** card headings, decades filter
- **Code:** `5bffbe1f`

**Aim:** the cards about editions and works are in their tabs.

**Steps:**

1. Open each of the three tabs: its cards' headings are shown (4, 4 and 5).
2. In *Kirjat* choose *Vuosikymmenittäin*: the page-count card's heading changes to decades.
