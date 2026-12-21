# every control of a card, and what Tallenna sends

- **Spec:** `tests/admin/adaptation-edit.spec.ts`
- **Page:** `/works/:id`, adaptations dialog
- **Role:** admin
- **Data:** work 5332; the API's answers are made up
- **Checks:** every field by type, source's value restored, links added and removed, request's content
- **Code:** `d6d24414`

**Aim:** every control of the form works, and only real changes are sent.

**Steps:**

1. Change the type to TV series, unknown, TV episode and radio play: each shows its own fields; restoring brings the film back.
2. Change titles and directors and restore each.
3. Set the first year, set and empty the last year, add a link and remove it.
4. Save: the request has the film's two links and only the first year as a change.
