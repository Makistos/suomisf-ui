# tag merge search does not offer the tag itself

- **Spec:** `tests/admin/tag.spec.ts`
- **Page:** `/tags/:id`, merge dialog
- **Role:** admin
- **Data:** tag 6 (avaruus); nothing is saved
- **Checks:** the tag itself is not offered for merging
- **Code:** `33088ffe`

**Aim:** a tag can't be merged into itself, which once deleted it.

**Steps:**

1. Open *Yhdistä* and type "avaruus".
2. *avaruusooppera* is offered, *avaruus* itself is not.
