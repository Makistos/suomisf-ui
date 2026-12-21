# turning off "Vain nimet" searches all text and is remembered

- **Spec:** `tests/anon/search.spec.ts`
- **Page:** `/`
- **Role:** visitor
- **Data:** search "Vihreä matka"
- **Checks:** *Vain nimet* off widens the hits, choice remembered over a reload
- **Code:** `c1345102`

**Aim:** the reader can search all text and the choice is kept.

**Steps:**

1. Type "Vihreä matka": one hit.
2. Turn *Vain nimet* off in the main menu and type the same again: more than one hit.
3. Reload: *Vain nimet* is still off.
