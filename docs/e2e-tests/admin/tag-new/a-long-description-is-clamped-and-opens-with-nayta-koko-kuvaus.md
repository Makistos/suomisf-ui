# a long description is clamped and opens with "Näytä koko kuvaus"

- **Spec:** `tests/admin/tag-new.spec.ts`
- **Page:** `/tags/:id`
- **Role:** admin
- **Data:** tag 305 (steampunk)
- **Checks:** description fold
- **Code:** `3cc9392b`

**Aim:** a long description doesn't push the works down.

**Steps:**

1. Open the tag: the description is cut.
2. *Näytä koko kuvaus* makes it taller, and the button turns to *Näytä vähemmän*.
