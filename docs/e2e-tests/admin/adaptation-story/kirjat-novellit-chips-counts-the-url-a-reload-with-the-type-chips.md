# Kirjat / Novellit chips: counts, the URL, a reload, with the type chips

- **Spec:** `tests/admin/adaptation-story.spec.ts`
- **Group:** Sovitukset page
- **Page:** `/sovitukset?pohja=novellit`
- **Role:** visitor
- **Data:** story 935's film
- **Checks:** books or stories chips with counts, type chips' counts follow, URL state, reload, Back
- **Code:** `7c749bde`

**Aim:** the reader can look at films of books or of stories only.

**Steps:**

1. Choose *Novellit*: one author and one row, and the count and the type chips follow. Reload: the same.
2. Choose *Kirjat*: no story. Choose *Kaikki*: the story is back. Go back: books only.
