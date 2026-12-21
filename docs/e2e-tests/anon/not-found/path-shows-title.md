# ${path} shows "${title}"

- **Spec:** `tests/anon/not-found.spec.ts`
- **Page:** `/works/:id`, `/people/:id`, `/tags/:id`, an unknown route
- **Role:** visitor
- **Data:** none of its own
- **Checks:** not-found heading, link home, no long wait
- **Cases:** `/works/9999999` Teosta ei löytynyt, `/people/9999999` Henkilöä ei löytynyt, `/tags/9999999` Asiasanaa ei löytynyt, `/no-such-page` Sivua ei löydy
- **Code:** `b47c614c`

**Aim:** a missing record or page says so at once, whichever way the API answers.

**Steps:**

1. Open the address: its own not-found heading is shown within 10 seconds.
2. There is a link back to the front page.
