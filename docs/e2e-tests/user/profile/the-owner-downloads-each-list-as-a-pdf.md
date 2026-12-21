# the owner downloads each list as a PDF

- **Spec:** `tests/user/profile.spec.ts`
- **Page:** `/users/:id?nakyma=…`
- **Role:** user
- **Data:** own profile, the three lists
- **Checks:** PDF download of each list, file name, file type
- **Code:** `cf4ab763`

**Aim:** the owner can take each list with them as a PDF.

**Steps:**

1. Open *Kokoelma*, *Muistilista* and *Luetut* in turn and click *Lataa PDF*.
2. The files are `owned.pdf`, `wishlist.pdf` and `read.pdf`, and each really is a PDF.
