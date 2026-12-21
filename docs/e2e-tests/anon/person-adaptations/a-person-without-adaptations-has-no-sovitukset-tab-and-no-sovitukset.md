# a person without adaptations has no Sovitukset tab and no Sovitukset fact

- **Spec:** `tests/anon/person-adaptations.spec.ts`
- **Page:** `/people/:id`
- **Role:** visitor
- **Data:** Barry Unsworth (1), no adaptations
- **Checks:** tab and fact absent
- **Code:** `80ec18c8`

**Aim:** a person without adaptations has no empty tab or fact.

**Steps:**

1. Open Unsworth and wait for the adaptations call to be answered.
2. The page has its *Tuotanto* fact but no *Sovitukset* tab or fact.
