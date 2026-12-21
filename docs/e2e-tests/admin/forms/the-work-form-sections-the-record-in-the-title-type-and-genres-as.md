# the work form: sections, the record in the title, type and genres as chips, Järjestys empty without a series

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** `/works/:id`, work form
- **Role:** admin
- **Data:** work 10 (Vihreä matka); saving is answered by the test
- **Checks:** sections in order, record in the title, type and genre chips, empty series number, request's content
- **Code:** `3692fb66`

**Aim:** the work form is arranged as agreed and doesn't change data by itself.

**Steps:**

1. Open the form: its title names the work, the six sections are in order, the type is first and *Muuta* is with the description.
2. The type and genre are chosen chips. The series number is empty, although the data has 0.
3. Add a genre and save: the request has both genres and no series number.
