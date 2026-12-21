# a book row's cover opens full size; several covers open a gallery of the book's covers

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id`, cover gallery
- **Role:** admin
- **Data:** persons 2435 and 8151 (one cover)
- **Checks:** cover gallery opens in full size, printing named, small covers, arrows off for one cover
- **Code:** `09bbe59a`

**Aim:** a row's cover opens that book's covers.

**Steps:**

1. Click the cover of *Pimeyden vasen käsi*: the full picture, the printing's name and two small covers. Close: still the same page.
2. Open a book with one cover: no small covers and the arrows are off.
