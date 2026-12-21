# Lehdet: role row, rows grouped by magazine with covers and the issue link, magazine chips and the year sort

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id?osio=lehdet`
- **Role:** admin
- **Data:** person 123 (35 cover pictures, editor of 3 issues)
- **Checks:** role chips, issues by magazine, row's link, title, year and pages, magazine chips, name filter, sorting by year, URL state
- **Code:** `bb42d913`

**Aim:** magazine work is listed like the books.

**Steps:**

1. Open the tab: two roles; the issues are under seven magazines with counts and covers.
2. One issue's row has its link, own title, year and pages.
3. Choose one magazine: its six issues. Filter by the issue's title, then by the magazine's name.
4. Sort by year: the headings are decades. The list offers only the orders for issues.
