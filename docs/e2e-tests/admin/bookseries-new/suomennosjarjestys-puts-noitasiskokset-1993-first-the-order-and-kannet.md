# Suomennosjärjestys puts Noitasiskokset (1993) first; the order and Kannet are in the URL

- **Spec:** `tests/admin/bookseries-new.spec.ts`
- **Page:** `/bookseries/:id`
- **Role:** admin
- **Data:** series 488 (Kiekkomaailma)
- **Checks:** sorting, cover view, URL state, reload
- **Code:** `c701ee84`

**Aim:** the reader chooses the order and the view, and they are kept.

**Steps:**

1. Choose *Suomennosjärjestys*: *Noitasiskokset* is first and the notes are gone.
2. *Kannet*: each cover has the book's number and link. Reload: still covers.
3. Sort by name: the URL follows.
