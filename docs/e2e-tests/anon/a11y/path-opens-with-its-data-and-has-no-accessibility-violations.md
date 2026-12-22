# ${path} opens with its data and has no accessibility violations

- **Spec:** `tests/anon/a11y.spec.ts`
- **Page:** every public page type, see Cases
- **Role:** visitor
- **Data:** none of its own
- **Checks:** the page's marker, no failed API request, axe (WCAG 2.1 A/AA), whole page
- **Cases:** `/`, `/works/63`, `/editions/1731`, `/people/368`, `/shorts/4985`, `/tags`, `/tags/521`, `/awards`, `/awards/27`, `/magazines`, `/magazines/6`, `/issues/767`, `/bookindex`, `/shortstoryindex`, `/stats` and its nine other tabs, `/latest`, `/publishers`, `/publishers/387`, `/bookseries`, `/bookseries/1`, `/pubseries`, `/pubseries/180`, `/people`, `/changes`, `/faq`, `/login`, `/nonfiction`, `/search?q=maailma&titles=1`, `/suggestions`
- **Code:** `23a85931`

**Aim:** every public page opens with its data for a visitor, and has no accessibility violations once that has loaded.

**Steps:**

1. Collect the API requests that fail, and open the page (`/tags`, with about 4,000 tags, gets triple the time): its marker element is shown (`/login` has none), and the heading the case names.
2. Wait until no progress bar is left and the network is quiet: no API request failed.
3. Scan the whole page with axe: no violations.
