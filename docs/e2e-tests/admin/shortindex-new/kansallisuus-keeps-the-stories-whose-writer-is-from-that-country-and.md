# "Kansallisuus" keeps the stories whose writer is from that country, and lives in the URL

- **Spec:** `tests/admin/shortindex-new.spec.ts`
- **Page:** `/shortstoryindex?kansallisuus=…`
- **Role:** admin
- **Data:** Finland; Sinisalo and Asimov
- **Checks:** nationality filter, URL state, reload
- **Code:** `432bbe78`

**Aim:** the stories can be limited by the writer's country.

**Steps:**

1. Choose *Suomi*: fewer stories, and the count names the country.
2. As a writer Sinisalo is found, Asimov is not. Reload: the country is kept.
