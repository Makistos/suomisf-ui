# Poe: the record, and one row per book with its printing years

- **Spec:** `tests/admin/short-new.spec.ts`
- **Page:** `/shorts/:id`
- **Role:** admin
- **Data:** story 714 (Poe, Kielivä sydän)
- **Checks:** header facts, breadcrumbs, linked writer and translator, one row a book with its printings
- **Code:** `bb4da232`

**Aim:** the page tells what the story is and in which books it can be read.

**Steps:**

1. Open the story: title, writer, original title with language and year, type, genre and translator.
2. *Julkaistu* has 3 books and 4 printings, in order.
3. The first book's row has its author, publisher and years; each year links to its printing.
4. An anthology names its editors.
