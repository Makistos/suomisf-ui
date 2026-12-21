# the page is drawn with its Sovitukset tab and fact, not before them; a link to the tab opens it

- **Spec:** `tests/anon/person-adaptations.spec.ts`
- **Page:** `/people/:id`, `/people/:id?osio=sovitukset`
- **Role:** visitor
- **Data:** Frank Herbert (1960); the adaptations call is held back 1.5 s
- **Checks:** page drawn once with the tab and the fact, link to the tab
- **Code:** `96087080`

**Aim:** the tab and the fact don't appear late and push the page down under a click.

**Steps:**

1. Hold back the adaptations call and open the page, with and without `osio=sovitukset`.
2. As soon as the page is drawn it has the tab and the fact.
3. With `osio=sovitukset` the tab is selected and its block is shown.
