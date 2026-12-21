# changes: day bars, a feed of days newest first, filters in the URL, the user for admins, Historia

- **Spec:** `tests/admin/latest-changes-new.spec.ts`
- **Page:** `/changes`
- **Role:** admin
- **Data:** none of its own
- **Checks:** day bars, days from the API, type chips, URL state, user filter for admins, change history dialog, older changes
- **Code:** `14ee01be`

**Aim:** an admin can follow what has been changed in the data.

**Steps:**

1. Open the page: 31 day bars and the API's days; the user filter is there.
2. Choose *Asiasanat*: the URL follows and only tags are listed.
3. Choose *Teokset* and *Historia*: the change history opens.
4. *Vanhemmat muutokset* adds days, when there are older ones.
