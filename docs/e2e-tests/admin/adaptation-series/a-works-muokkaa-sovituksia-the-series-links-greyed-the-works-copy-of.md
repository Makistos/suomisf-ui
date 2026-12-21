# a work's Muokkaa sovituksia: the series' links greyed, the work's copy of one removable, details read-only

- **Spec:** `tests/admin/adaptation-series.spec.ts`
- **Group:** work pages
- **Page:** `/works/:id`, adaptations dialog
- **Role:** admin
- **Data:** work 5250 (Haltijakirja); saving is answered by the test
- **Checks:** series' links and details locked, link to the series' page, own copy of a link removed, request's content, axe in the dialog
- **Code:** `8e97e5bb`

**Aim:** on a work's page only the work's own part of a shared film can be changed.

**Steps:**

1. *Muokkaa*: both links are shown as the series' and locked, and so are the titles and the type.
2. *Poista teoksen oma linkki*: the card says it will be removed. Save: the request leaves that link out.
