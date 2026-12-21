# name search from the start of a word, letters, nationality and birth years; paging and rows

- **Spec:** `tests/admin/people-new.spec.ts`
- **Page:** `/people`
- **Role:** admin
- **Data:** search "king"
- **Checks:** name search from the start of a word, letters, nationality, birth years, clearing, paging, rows per page, URL state
- **Code:** `a8f17be9`

**Aim:** a person can be found by any of the filters.

**Steps:**

1. Search "king": Stephen King, but no Buckingham or Hawking. Clear.
2. Choose the letter Ä: every name starts with it.
3. Choose *Yhdysvallat* and the years 1940–1949: every birth year fits. Clear: the plain URL.
4. Go to page 2, then choose 100 rows: back on page 1 with 100 rows.
