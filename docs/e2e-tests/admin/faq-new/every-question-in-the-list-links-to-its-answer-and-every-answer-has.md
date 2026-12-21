# every question in the list links to its answer, and every answer has text

- **Spec:** `tests/admin/faq-new.spec.ts`
- **Page:** `/faq`
- **Role:** admin
- **Data:** none of its own
- **Checks:** question list links to answers, answers have text
- **Code:** `c418396c`

**Aim:** every question leads to a real answer.

**Steps:**

1. Open the page: the list has seven questions.
2. Each link's section has the question as its heading and a text clearly longer than it.
3. The site's description and the definitions of *Painos* and *Laitos* are there.
