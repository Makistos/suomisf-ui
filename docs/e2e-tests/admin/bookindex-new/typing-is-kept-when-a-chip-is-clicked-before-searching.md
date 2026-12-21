# typing is kept when a chip is clicked before searching

- **Spec:** `tests/admin/bookindex-new.spec.ts`
- **Page:** `/bookindex`
- **Role:** admin
- **Data:** none of its own
- **Checks:** typed text kept when a chip is clicked
- **Code:** `132ff87d`

**Aim:** the reader doesn't lose what they have typed.

**Steps:**

1. Type a title without searching and click *Romaani*: the text is still in the field.
