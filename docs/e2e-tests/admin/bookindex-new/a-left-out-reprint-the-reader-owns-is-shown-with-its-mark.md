# a left-out reprint the reader owns is shown with its mark

- **Spec:** `tests/admin/bookindex-new.spec.ts`
- **Page:** `/bookindex?tekija=…&nimi=…`
- **Role:** admin
- **Data:** Stoker, Kammoittava kreivi; the ownership is made up in the API's answer
- **Checks:** owned reprint listed and marked
- **Code:** `788790b0`

**Aim:** a reprint that is otherwise left out is shown to its owner.

**Steps:**

1. Answer that the user owns the reprint of 1992: it has a line with the mark, and there is one line more.
