# the contents start closed behind "Näytä sisältö (N)" and open on a click

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** work 3973 (a collection)
- **Checks:** contents fold with their number
- **Code:** `d9ecae4d`

**Aim:** a long list of stories doesn't push the page down (#98).

**Steps:**

1. *Näytä sisältö* tells the number of stories in the API's answer, and none is shown.
2. Open it: linked stories. Close it: none.
