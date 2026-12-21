# a publisher without books says which magazine it publishes

- **Spec:** `tests/admin/publishers-new.spec.ts`
- **Page:** `/publishers`
- **Role:** admin
- **Data:** publisher 6 (Aikakone ry)
- **Checks:** publisher without books names its magazine
- **Code:** `88b4f643`

**Aim:** a publisher that only publishes a magazine isn't an empty row.

**Steps:**

1. Its row says it has no books and links to the magazine with the number of issues.
