# a series gets tags in its form; the series and tag pages show them

- **Spec:** `tests/admin/bookseries-tags.spec.ts`
- **Page:** `/bookseries/:id`, `/tags/:id`, book series form
- **Role:** admin
- **Data:** creates a series and deletes it; creates a tag (not deleted)
- **Checks:** tag field with an existing and a new tag, tags on the series page, series on the tag page, removal
- **Code:** `c5e7c560`

**Aim:** a book series can have tags, and the tag pages know it.

**Steps:**

1. Create a series with the tag *dystopia* and a new tag made with *Lisää uusi*.
2. The series page shows both, grouped by tag type.
3. The new tag's page lists the series under *Kirjasarjat* and counts it; tag 303, without series, has no such list.
4. Remove both tags in the form: neither page shows them any more.
5. Delete the series.
