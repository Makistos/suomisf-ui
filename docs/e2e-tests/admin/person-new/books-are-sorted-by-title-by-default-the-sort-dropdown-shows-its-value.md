# books are sorted by title by default; the sort dropdown shows its value and changes it without breaking the page

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id`
- **Role:** admin
- **Data:** person 2286
- **Checks:** title order by default, sorting by the original's year, URL state
- **Code:** `dd348b0f`

**Aim:** the books are in order, and the order can be changed.

**Steps:**

1. The list shows *Nimi*; the 75 books under the own name are in Finnish order.
2. Choose *Alkuteoksen vuosi*: the headings are decades and the URL follows.
