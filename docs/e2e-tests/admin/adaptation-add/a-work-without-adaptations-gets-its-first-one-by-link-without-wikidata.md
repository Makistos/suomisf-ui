# a work without adaptations gets its first one by link, without Wikidata

- **Spec:** `tests/admin/adaptation-add.spec.ts`
- **Page:** `/works/:id`, new adaptation dialog
- **Role:** admin
- **Data:** work 4470 (no adaptations); the API's answer is made up
- **Checks:** first adaptation by link, type chosen, request's content
- **Code:** `3c43674a`

**Aim:** the first adaptation can be added without Wikidata.

**Steps:**

1. *Lisää sovitus* › *Lisää linkillä*: type an IMDb link, choose *Tv-sarja* and save.
2. The dialog closes and the request has the link and the type.
