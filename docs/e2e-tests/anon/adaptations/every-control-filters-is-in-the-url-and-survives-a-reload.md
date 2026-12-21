# every control filters, is in the URL and survives a reload

- **Spec:** `tests/anon/adaptations.spec.ts`
- **Page:** `/sovitukset`
- **Role:** visitor
- **Data:** E2E seed
- **Checks:** type chips with counts, author, director, genre and both year filters, URL state, reload
- **Code:** `c473cecb`

**Aim:** every filter narrows the list, is kept in the URL and survives a reload.

**Steps:**

1. The type chips show 9, 6, 2 and 0. Choose *Tv-sarjat*: two lines and `tyyppi=tv`, also after a reload; *Kaikki* clears it.
2. Author "king" leaves Stephen King; director "jennings" leaves his film; genre *Kauhu* leaves Stephen King. Each is in the URL.
3. Work years 1970–1980 leave Douglas Adams and Stephen King, with `teosvuosi=1970-1980`.
4. Open the page with `sovitusvuosi=1999-2001`: one line, the year field filled in and the count 1 work, 1 adaptation.
