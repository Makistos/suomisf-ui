# a new laitos shows its own title and translators; a reprint that differs only by number and year is left out (Stoker's Kammoittava kreivi)

- **Spec:** `tests/admin/bookindex-new.spec.ts`
- **Page:** `/bookindex?tekija=…&nimi=…`
- **Role:** admin
- **Data:** Stoker, Kammoittava kreivi
- **Checks:** new editions with their own title and translators, plain reprints left out
- **Code:** `f102edc1`

**Aim:** the row lists the printings that differ, not every reprint.

**Steps:**

1. The first line has the first printing.
2. The second edition has its title and translator, and its later printings are listed when their series differs. The third edition is last.
