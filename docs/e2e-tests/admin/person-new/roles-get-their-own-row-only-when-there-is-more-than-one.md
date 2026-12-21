# roles get their own row only when there is more than one

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id?rooli=…`
- **Role:** admin
- **Data:** persons 191 (Hannu Mäkelä) and 2435
- **Checks:** role chips with counts, URL state, none for a single role
- **Code:** `76dc32bc`

**Aim:** a person's books can be looked at by what they did.

**Steps:**

1. The first has written, translated and drawn covers. Choose *Kääntänyt*: 28 books.
2. Le Guin has one role and no such row.
