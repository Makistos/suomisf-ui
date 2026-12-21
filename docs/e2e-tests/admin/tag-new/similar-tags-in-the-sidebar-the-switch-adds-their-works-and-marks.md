# similar tags in the sidebar; the switch adds their works and marks which tag each came from

- **Spec:** `tests/admin/tag-new.spec.ts`
- **Page:** `/tags/:id?samankaltaiset=1`
- **Role:** admin
- **Data:** tag 303 (kyberpunk); skipped when it has no similar tags
- **Checks:** similar tags in the side, their works included on request, source tag named, URL state, reload
- **Code:** `df084d31`

**Aim:** the reader can widen the list to similar tags and see why a work is there.

**Steps:**

1. The side has a link to each similar tag.
2. Tick *Myös samankaltaisten asiasanojen teokset*: the total grows or stays, and the URL follows.
3. An added work names the similar tag it came from. Reload: still ticked.
