# a printing the user owns is marked before its year

- **Spec:** `tests/admin/short-new.spec.ts`
- **Page:** `/shorts/:id`
- **Role:** admin
- **Data:** story 714; the ownership is made up in the API's answer
- **Checks:** owned printing marked
- **Code:** `cca8b76f`

**Aim:** a signed-in user sees which printing of the book they own.

**Steps:**

1. Answer that the user owns the printing of 1975.
2. The book's row has one ownership mark, right before 1975.
