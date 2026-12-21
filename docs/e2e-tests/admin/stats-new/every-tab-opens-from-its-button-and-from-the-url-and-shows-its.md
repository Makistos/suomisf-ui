# every tab opens from its button and from the URL, and shows its statistics; the admin tabs are there

- **Spec:** `tests/admin/stats-new.spec.ts`
- **Page:** `/stats`, `/stats?tab=…`
- **Role:** admin
- **Data:** none of its own
- **Checks:** twelve tabs with content, tab from a click and from the URL, admin tabs
- **Code:** `4e64566b`

**Aim:** every statistics tab opens and shows something.

**Steps:**

1. Open the page: 12 tabs, the first one selected, and its cards.
2. Click every other tab in turn: it is selected, the URL gets `tab=` and the panel isn't empty.
3. Open `?tab=lehdet`: the tab is selected and has its cards.
