# a suggested duplicate tag pair is dismissed and restored

- **Spec:** `tests/admin/admin-tools.spec.ts`
- **Page:** `/admin?tyokalu=asiasanaparit`
- **Role:** admin
- **Data:** the first suggested pair (second in Firefox); restored
- **Checks:** view counts, pair dismissed with the admin's name, restored
- **Code:** `39c54800`

**Aim:** an admin can say that two tags aren't the same, and undo it.

**Steps:**

1. Each view button has its count.
2. *Eri asiasanat*: the pair leaves the list and is under *Hylätyt* with Test Admin.
3. *Palauta*: it is back among the duplicates.
