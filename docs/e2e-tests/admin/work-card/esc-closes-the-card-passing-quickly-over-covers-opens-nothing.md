# Esc closes the card; passing quickly over covers opens nothing

- **Spec:** `tests/admin/work-card.spec.ts`
- **Group:** on Kirjaehdotukset
- **Page:** `/suggestions`, work card
- **Role:** admin
- **Data:** none of its own
- **Checks:** Esc closes the card, no card on a quick pass
- **Code:** `8eaac8e8`

**Aim:** the card doesn't get in the way.

**Steps:**

1. Hover a cover and press Esc: the card closes.
2. Pass quickly over three covers: no card opens.
