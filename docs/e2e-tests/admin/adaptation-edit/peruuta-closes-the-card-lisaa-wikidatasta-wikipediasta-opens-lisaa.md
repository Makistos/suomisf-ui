# Peruuta closes the card; Lisää Wikidatasta / Wikipediasta opens Lisää sovitus

- **Spec:** `tests/admin/adaptation-edit.spec.ts`
- **Page:** `/works/:id`, adaptations dialog
- **Role:** admin
- **Data:** work 5332; the API's answers are made up
- **Checks:** cancelling a card, way to adding from Wikidata
- **Code:** `65ee99da`

**Aim:** the admin can stop editing or move to adding.

**Steps:**

1. *Muokkaa*, then *Peruuta*: the form closes.
2. *Lisää Wikidatasta / Wikipediasta*: the dialog *Lisää sovitus* opens.
