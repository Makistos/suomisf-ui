# admin links a tag as similar in the edit dialog and removes it

- **Spec:** `tests/admin/tag-similar.spec.ts`
- **Page:** `/tags/:id`, tag form
- **Role:** admin
- **Data:** creates two tags through the API and deletes them
- **Checks:** similar tag added and removed in the form, shown on the page, checked in the API
- **Code:** `d4cbac18`

**Aim:** an admin can say by hand that two tags are similar.

**Steps:**

1. Open the first tag: it has no similar tags. Open *Muokkaa*.
2. Add the second tag: the list says *Liittyvä, lisätty käsin*, and the page lists it too.
3. Remove it in the form: the list and the API's answer are empty.
