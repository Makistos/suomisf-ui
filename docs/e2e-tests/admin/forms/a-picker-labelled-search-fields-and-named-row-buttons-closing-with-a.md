# a picker: labelled search fields and named row buttons; closing with a changed list asks; a failed save stays in the dialog

- **Spec:** `tests/admin/forms.spec.ts`
- **Page:** `/works/:id`, story picker
- **Role:** admin
- **Data:** work 50 (Ihmisen paluu, 5 stories); saving is answered by the test
- **Checks:** labels, named delete buttons, question before discarding, failed save keeps the list
- **Code:** `c2539a72`

**Aim:** the picker is as careful with changes as the forms.

**Steps:**

1. Open the picker: labelled fields and five stories. Without changes Esc closes it.
2. Remove a story and press Esc: the question names the stories. Stay: four stories.
3. Save with a failing answer: the reason is shown and there are still four. Discard.
