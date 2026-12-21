# ${path} has no accessibility violations

- **Spec:** `tests/anon/a11y.spec.ts`
- **Page:** every public page type, see Cases
- **Role:** visitor
- **Data:** none of its own
- **Checks:** axe (WCAG 2.1 A/AA), whole page
- **Cases:** `/`, `/works/63`, `/editions/1731`, `/people/368`, `/shorts/4985`, `/tags`, `/tags/521`, `/awards`, `/awards/27`, `/magazines`, `/magazines/6`, `/bookindex`, `/shortstoryindex`, `/stats` and its nine other tabs, `/latest`, `/publishers`, `/bookseries`, `/bookseries/1`, `/pubseries`, `/people`, `/changes`, `/faq`, `/login`, `/nonfiction`, `/search?q=maailma&titles=1`
- **Code:** `69cb8438`

**Aim:** no public page has accessibility violations once its content has loaded.

**Steps:**

1. Open the page (`/tags`, with about 4,000 tags, gets triple the time).
2. Where the case names a heading, wait for it; wait until no progress bar is left and the network is quiet.
3. Scan the whole page with axe: no violations.
