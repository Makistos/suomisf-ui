# Kannet shows the covers by year with the number under each, in the URL

- **Spec:** `tests/admin/magazine-new.spec.ts`
- **Page:** `/magazines/:id`
- **Role:** admin
- **Data:** magazine 47 (Tähtivaeltaja)
- **Checks:** cover view, URL state, reload
- **Code:** `b00c3600`

**Aim:** the issues can be looked at as covers.

**Steps:**

1. *Kannet*: the URL gets `nakyma=kannet`, the covers are under their years with the number below, and each links to its issue.
2. Reload: still covers. *Lista* clears the URL.
