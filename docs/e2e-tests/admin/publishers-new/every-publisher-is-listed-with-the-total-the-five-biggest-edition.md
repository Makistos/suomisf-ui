# every publisher is listed with the total, the five biggest, edition counts, years and full names

- **Spec:** `tests/admin/publishers-new.spec.ts`
- **Page:** `/publishers`
- **Role:** admin
- **Data:** publisher 387 (WSOY)
- **Checks:** totals, five biggest linked, row's full name, editions and years from the API, Finnish name order
- **Code:** `81e1f4cd`

**Aim:** the list has every publisher with its main facts.

**Steps:**

1. Open the page: as many rows as in the API's answer, and the five biggest named in the lead.
2. WSOY's row has its full name, number of printings and years.
3. The names are in Finnish order and the URL is plain.
