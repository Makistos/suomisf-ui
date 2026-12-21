# a Kokoomateos shows its parts' tags with its own, each once (issue #111)

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** work 6876 (Tarinoita muumilaaksosta, an omnibus)
- **Checks:** tags of the contained works, each once
- **Code:** `dd9561a9`

**Aim:** an omnibus also has its parts' tags (#111).

**Steps:**

1. Open the tags: *kalastus*, which only a part has, is there, and no tag is repeated.
