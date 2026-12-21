# main search finds a person and opens their page

- **Spec:** `tests/anon/search.spec.ts`
- **Page:** `/`, `/people/:id`
- **Role:** visitor
- **Data:** person 368 (Johanna Sinisalo)
- **Checks:** main menu search, person hit opens the person
- **Code:** `5fa270dd`

**Aim:** a name typed in the main search leads to the person.

**Steps:**

1. Type "Sinisalo" and click the hit *Sinisalo, Johanna*: person 368 opens.
