# a logged-in user gets ten suggestions and a genre narrows them, without errors

- **Spec:** `tests/user/suggestion.spec.ts`
- **Page:** `/suggestions`
- **Role:** user
- **Data:** none of its own
- **Checks:** ten suggestions, genre filter, URL state, no page errors
- **Code:** `2b82b71c`

**Aim:** a signed-in user gets book suggestions and can narrow them.

**Steps:**

1. Open `/suggestions`: the status tells how many works match and ten are shown.
2. Choose the genre *Science Fiction*: the URL gets `genre=5` and the number changes. There were no page errors.
