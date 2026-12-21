# admin can create, edit and delete a person

- **Spec:** `tests/admin/person.spec.ts`
- **Page:** `/people/:id`, person form
- **Role:** admin
- **Data:** creates `E2E_TEST_person_…` and deletes it
- **Checks:** create, edit and delete through the forms, order of the form's sections
- **Code:** `7dcc1601`

**Aim:** an admin can manage a person from start to end.

**Steps:**

1. On person 1 choose *Uusi henkilö*: the sections are Nimet, Elämä, Linkit, Esittely. Give the names and save: the person's page opens.
2. *Muokkaa*: change the names; the heading follows.
3. *Poista* and confirm: `/people` opens.
