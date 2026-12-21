# a publisher with a magazine has a Lehdet tab; one without falls back to the printings

- **Spec:** `tests/admin/publisher-new.spec.ts`
- **Page:** `/publishers/:id?valilehti=lehdet`
- **Role:** admin
- **Data:** publisher 85 (Tähtivaeltaja's publisher) and 387
- **Checks:** magazines tab, linked magazine with its issues, no tab without magazines
- **Code:** `79e2896c`

**Aim:** a magazine's publisher shows the magazine; others don't have the tab.

**Steps:**

1. Open the tab: the magazine with its link and number of issues.
2. Open the same address for WSOY: there is no such tab, and the printings are shown.
