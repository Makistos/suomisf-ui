# an admin's visit looks for a picture on Wikimedia when the person has none, shows it and saves it

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id`
- **Role:** admin
- **Data:** person 874 (James W. Kunetka, no picture); the search and the saves are answered by the test
- **Checks:** picture looked for, shown with its credit and saved, request's content
- **Code:** `739171f4`

**Aim:** an admin's visit brings a missing portrait.

**Steps:**

1. Open the person: the found picture and its credit are shown, and *Kuva lisätty*.
2. Two requests save the picture with its licence and the link to its source.
