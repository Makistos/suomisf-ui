# right-clicking the header cover gives the old page's menu: Lisää kuva, Poista kuva, Kopioi osoite (#91)

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`, cover menu
- **Role:** admin
- **Data:** work 3984; uploads and deletions are answered by the test
- **Checks:** right-click menu on the header's cover, address copied, cover deleted and added, confirmation, request's content
- **Code:** `4cbc53f4`

**Aim:** an admin can manage the header's cover from its menu (#91).

**Steps:**

1. Right-click the cover: add, delete and copy the address.
2. Copy: the address is the cover's. Delete and confirm: the request is for that printing's cover.
3. Add a file: the request is for the same printing, and *Kuva lisätty*.
