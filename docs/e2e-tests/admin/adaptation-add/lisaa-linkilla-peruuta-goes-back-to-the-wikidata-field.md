# Lisää linkillä: Peruuta goes back to the Wikidata field

- **Spec:** `tests/admin/adaptation-add.spec.ts`
- **Page:** `/works/:id`, new adaptation dialog
- **Role:** admin
- **Data:** work 4470 (no adaptations)
- **Checks:** cancelling returns to the Wikidata field
- **Code:** `d6a70e49`

**Aim:** the admin can change their mind between a link and Wikidata.

**Steps:**

1. *Lisää linkillä* hides the Wikidata field; *Peruuta* brings it back.
