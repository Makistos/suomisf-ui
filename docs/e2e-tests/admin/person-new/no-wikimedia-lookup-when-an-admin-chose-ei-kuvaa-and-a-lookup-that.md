# no Wikimedia lookup when an admin chose "Ei kuvaa", and a lookup that finds nothing says so

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id`
- **Role:** admin
- **Data:** person 1 (marked as having no picture) and 888 (Eugène Sue); the search is answered by the test
- **Checks:** no search when a picture isn't wanted, message when none is found
- **Code:** `0fc062b5`

**Aim:** the picture search respects an admin's choice and tells its result.

**Steps:**

1. Open person 1: nothing is searched and there is no picture.
2. Open person 888 with an empty answer: *Kuvia ei löytynyt*.
