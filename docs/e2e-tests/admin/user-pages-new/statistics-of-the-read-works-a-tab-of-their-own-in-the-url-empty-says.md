# statistics of the read works: a tab of their own in the URL; empty says so

- **Spec:** `tests/admin/user-pages-new.spec.ts`
- **Page:** `/users/:id?nakyma=tilastot&tilasto=luetut`
- **Role:** admin
- **Data:** user 2 (no read marks)
- **Checks:** tab of read works, URL state, empty message
- **Code:** `8c696903`

**Aim:** read works have their own statistics, also when there are none.

**Steps:**

1. Open *Luetut* in the statistics: the URL follows and the page says there are no read works.
2. Back to *Kokoelma*: the URL is as before.
