# the list loads without works: names, parents, authors, books and years; filters and sorts in the URL

- **Spec:** `tests/admin/bookseries-new.spec.ts`
- **Page:** `/bookseries`
- **Role:** admin
- **Data:** Kiekkomaailma, Soturikissat
- **Checks:** all series listed from the API, row's facts, name and author search, main series only, sorting, URL state, reload, clearing
- **Code:** `273ff9a7`

**Aim:** the list tells the main facts of every book series and can be narrowed and sorted.

**Steps:**

1. Open the page: as many rows as in the API's answer; Kiekkomaailma has its original name, author and 34 books.
2. A subseries links to its main series.
3. Search the name "disc", then the author "hunter" and tick *Vain pääsarjat*: kept after a reload.
4. *Tyhjennä*, then sort by books: the counts fall.
