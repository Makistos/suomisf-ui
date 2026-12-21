# above the list, how many of the filtered printings the reader owns; it follows the filters

- **Spec:** `tests/admin/publisher-new.spec.ts`
- **Page:** `/publishers/:id`
- **Role:** admin
- **Data:** publisher 387; the ownership is made up in the API's answer
- **Checks:** number of owned and wishlisted printings, follows the filters
- **Code:** `d74cfa2d`

**Aim:** a signed-in user sees how many of the listed printings they own.

**Steps:**

1. Answer with 12 owned and 2 wanted: the sentence is above the list, not in the header.
2. Limit to 1976: only the wanted one is told. Search something that doesn't exist: no sentence.
