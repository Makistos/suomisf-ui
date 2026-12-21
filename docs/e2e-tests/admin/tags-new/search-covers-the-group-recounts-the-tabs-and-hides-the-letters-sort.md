# search covers the group, recounts the tabs and hides the letters; sort by count

- **Spec:** `tests/admin/tags-new.spec.ts`
- **Page:** `/tags?ryhma=aiheet`
- **Role:** admin
- **Data:** search "punk"
- **Checks:** name search over the group, tab counts of the search, sorting by count, clearing, URL state
- **Code:** `e6585e88`

**Aim:** a tag can be found by a part of its name in any group.

**Steps:**

1. Search "punk": the letters are gone, the rows are the API's and the tabs count the hits.
2. In *Alalajit* there is *kyberpunk*. Sort by the most common: the counts fall.
3. *Tyhjennä haku*: the search is gone from the URL.
