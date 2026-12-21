# HTML in a description is shown without running scripts

- **Spec:** `tests/anon/sanitize.spec.ts`
- **Page:** `/awards/:id`
- **Role:** visitor
- **Data:** award 27; its description is replaced with harmful HTML in the answer
- **Checks:** stored HTML cleaned, no script runs
- **Code:** `a0107330`

**Aim:** nothing in a stored description can run in a visitor's browser.

**Steps:**

1. Answer the award call with a description that has an `onerror` image, a script and a `javascript:` link.
2. Open the page: the description's text is shown.
3. Click the link: no script has run, and no `onerror` or `javascript:` is left on the page.
