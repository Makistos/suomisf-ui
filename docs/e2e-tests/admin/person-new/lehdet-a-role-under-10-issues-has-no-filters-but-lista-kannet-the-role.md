# Lehdet: a role under 10 issues has no filters but Lista / Kannet; the role and view are in the URL

- **Spec:** `tests/admin/person-new.spec.ts`
- **Page:** `/people/:id?osio=lehdet`
- **Role:** admin
- **Data:** person 123
- **Checks:** role from a click, no filters for a short list, cover view, URL state, gallery, link to the issue
- **Code:** `7ed2fca7`

**Aim:** a role with few issues is shown simply.

**Steps:**

1. Choose *Päätoimittaja*: three rows and no filters; the URL follows.
2. *Kannet*: three covers. The gallery has three. Click the title: the issue opens.
