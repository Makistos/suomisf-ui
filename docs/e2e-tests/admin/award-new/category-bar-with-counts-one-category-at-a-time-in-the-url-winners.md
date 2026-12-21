# category bar with counts; one category at a time in the URL; winners oldest first, newest first on request

- **Spec:** `tests/admin/award-new.spec.ts`
- **Page:** `/awards/:id?luokka=…`
- **Role:** admin
- **Data:** award 2 (Hugo)
- **Checks:** category bar, URL state, year order, reload
- **Code:** `e0a216db`

**Aim:** the reader can look at one category's winners in either order.

**Steps:**

1. Choose *Paras romaani*: the URL follows and only its winners are listed, the oldest first.
2. Click *Vuosi*: the newest is first. Reload: still one category.
3. *Kaikki*: several categories again.
