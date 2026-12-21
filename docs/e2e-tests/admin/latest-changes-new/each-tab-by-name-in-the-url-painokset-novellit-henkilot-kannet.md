# each tab by name in the URL: painokset, novellit, henkilöt, kannet

- **Spec:** `tests/admin/latest-changes-new.spec.ts`
- **Page:** `/latest?tyyppi=…`
- **Role:** admin
- **Data:** none of its own
- **Checks:** tabs with their own rows, tab from the URL, URL state, more on request
- **Code:** `57cf1009`

**Aim:** each kind of addition has its own tab with an address.

**Steps:**

1. Open `?tyyppi=painokset`: the tab is selected and has 20 printings with linked publishers.
2. Click stories, people and covers: 20 of each. In covers load 20 more.
3. Click *Teokset*: the URL is `/latest`.
