# admin sees visitor charts and can filter the page view log

- **Spec:** `tests/admin/site-stats.spec.ts`
- **Page:** `/stats?tab=…`
- **Role:** admin
- **Data:** page views copied from the dev database
- **Checks:** visitor charts, page view log filter
- **Code:** `b81e69ef`

**Aim:** an admin can follow the site's visits.

**Steps:**

1. Open the tab *Kävijät*: the daily visitors and the browsers have their charts.
2. Open *Käynnit*: the log has rows.
3. Filter the page column by `/works/`: every row is a work page.
