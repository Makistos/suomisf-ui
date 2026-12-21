# printings are grouped by laitos by default, and the URL stays clean

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`
- **Role:** admin
- **Data:** work 1514 (three editions)
- **Checks:** printings by edition by default, URL state
- **Code:** `b87bdb05`

**Aim:** the printings are grouped by edition unless the reader chooses otherwise.

**Steps:**

1. Open the work: three headings and a plain URL.
2. Choose *Samanlaiset yhdessä*: it is in the URL.
