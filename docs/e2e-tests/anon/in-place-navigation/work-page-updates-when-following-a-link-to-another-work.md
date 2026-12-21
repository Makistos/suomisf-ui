# work page updates when following a link to another work

- **Spec:** `tests/anon/in-place-navigation.spec.ts`
- **Page:** `/works/:id`
- **Role:** visitor
- **Data:** work 63 (Etelän tähti) and its omnibus Merkilliset matkat
- **Checks:** link to another work, content replaced without a remount
- **Code:** `6a0eb215`

**Aim:** following a link from one work to another replaces the whole content.

**Steps:**

1. Open work 63 and click the omnibus under *Myös teoksessa*.
2. The URL changes, the omnibus's heading is shown and *Etelän tähti* no longer is.
