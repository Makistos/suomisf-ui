# Lisää sovitus of a single TV episode names its series and adds the tv-sarja tag

- **Spec:** `tests/admin/adaptation-add.spec.ts`
- **Page:** `/works/:id`, new adaptation dialog
- **Role:** admin
- **Data:** work 6016; the API's answer is made up
- **Checks:** preview of a TV episode
- **Code:** `b018b361`

**Aim:** a single episode names its series.

**Steps:**

1. Fetch the episode: the preview has the series and the tag *tv-sarja*.
