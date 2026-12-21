# a person search matches every role; the role narrows it to her own texts; the person is bold, others say why

- **Spec:** `tests/admin/shortindex-new.spec.ts`
- **Page:** `/shortstoryindex?henkilo=…`
- **Role:** admin
- **Data:** Sinisalo
- **Checks:** person search over every role, role filter, URL state, reload, match marked
- **Code:** `948d5993`

**Aim:** a person's stories are found, and each row tells why it is there.

**Steps:**

1. Search the person: the name is bold in their own texts, and other rows tell the role.
2. Choose the role *Kirjoittaja*: fewer rows and no role notes. Reload: the role is kept.
