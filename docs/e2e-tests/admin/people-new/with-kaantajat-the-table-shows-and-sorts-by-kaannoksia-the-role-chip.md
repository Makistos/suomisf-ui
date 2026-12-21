# with Kääntäjät the table shows and sorts by Käännöksiä; the role chip is in the URL and survives reload and back

- **Spec:** `tests/admin/people-new.spec.ts`
- **Page:** `/people?rooli=…`
- **Role:** admin
- **Data:** none of its own
- **Checks:** role chips, columns follow the role, URL state, reload, Back
- **Code:** `8e112fe9`

**Aim:** choosing a role shows the count that matters for it.

**Steps:**

1. Choose *Kääntäjät*: fewer people, all translators, and the only count is *Käännöksiä*. Sort by it.
2. Reload: the same. Choose *Kansitaiteilijat*: *Kansia*. Go back: *Käännöksiä*.
