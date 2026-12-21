# statistics of the read works show works, not editions, and no condition or value

- **Spec:** `tests/admin/user-pages-new.spec.ts`
- **Page:** `/users/:id?nakyma=tilastot&tilasto=luetut`
- **Role:** admin
- **Data:** user 2; the API's answers are made up
- **Checks:** numbers and bars of read works, no value or condition
- **Code:** `f612d9b3`

**Aim:** the statistics of read works talk about works, not owned printings.

**Steps:**

1. Answer with three read works: three numbers and seven groups of bars, without condition.
2. There is no value breakdown; the awarded ones and the series are counted from works.
