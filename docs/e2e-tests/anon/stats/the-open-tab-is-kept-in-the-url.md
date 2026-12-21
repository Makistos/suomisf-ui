# the open tab is kept in the URL

- **Spec:** `tests/anon/stats.spec.ts`
- **Page:** `/stats?tab=…`
- **Role:** visitor
- **Data:** none of its own
- **Checks:** tab from the URL, URL state
- **Code:** `9970076f`

**Aim:** a link to a statistics tab opens that tab.

**Steps:**

1. Open `/stats?tab=lehdet`: the tab *Lehdet* is selected and its first chart's heading is shown.
2. Click *Kustantajat*: the URL gets `tab=kustantajat`.
