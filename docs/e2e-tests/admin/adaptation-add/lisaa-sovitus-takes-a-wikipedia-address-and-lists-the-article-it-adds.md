# Lisää sovitus takes a Wikipedia address and lists the article it adds

- **Spec:** `tests/admin/adaptation-add.spec.ts`
- **Page:** `/works/:id`, new adaptation dialog
- **Role:** admin
- **Data:** work 5332; the API's answer is made up
- **Checks:** preview by Wikipedia address, request's content
- **Code:** `f6f2139d`

**Aim:** a Wikipedia address works as well as a Wikidata id.

**Steps:**

1. Type an article's address and fetch: the preview lists the Wikipedia link, and the address was sent as it is.
