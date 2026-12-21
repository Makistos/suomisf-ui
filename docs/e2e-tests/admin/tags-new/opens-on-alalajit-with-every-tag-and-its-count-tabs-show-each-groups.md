# opens on Alalajit with every tag and its count; tabs show each group's size

- **Spec:** `tests/admin/tags-new.spec.ts`
- **Page:** `/tags`
- **Role:** admin
- **Data:** none of its own
- **Checks:** first group by default, tags with counts from the API, group sizes in the tabs, no letters for a small group
- **Code:** `ced8401d`

**Aim:** the tag list opens on something of a readable size.

**Steps:**

1. Open the page: *Alalajit* is selected, with every tag, its count and its link.
2. Each tab shows its group's size. There is no letter bar.
3. The introduction tells the number of tags in seven groups.
