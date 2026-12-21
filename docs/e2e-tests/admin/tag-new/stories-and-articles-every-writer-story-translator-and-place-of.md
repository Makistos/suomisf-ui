# stories and articles: every writer, story, translator and place of publication is a link

- **Spec:** `tests/admin/tag-new.spec.ts`
- **Page:** `/tags/:id?valilehti=novellit`
- **Role:** admin
- **Data:** tag 303 (kyberpunk)
- **Checks:** stories and articles tabs, linked titles, writers and places of publication, URL state
- **Code:** `acde7861`

**Aim:** the tag's stories and articles are listed with everything linked.

**Steps:**

1. Open the stories tab: all the stories; the first has links to itself, its writer and where it was published.
2. Open *Artikkelit*, then *Teokset*: the URL follows.
