# on a phone each person is a card with the counts that aren't zero; no sideways scroll; no accessibility violations

- **Spec:** `tests/admin/people-new.spec.ts`
- **Page:** `/people?haku=…`
- **Role:** admin
- **Data:** Stephen King
- **Checks:** site background, axe, phone cards with a sort list, no sideways scroll on a phone, URL state
- **Code:** `d923ded7`

**Aim:** the page looks like the site, is accessible and works on a phone.

**Steps:**

1. The page's background is the site's own and axe finds no violations.
2. At 390 px wide there is a sort list and no sideways scroll; King's card has his counts.
3. Choose the most works first: the URL follows.
