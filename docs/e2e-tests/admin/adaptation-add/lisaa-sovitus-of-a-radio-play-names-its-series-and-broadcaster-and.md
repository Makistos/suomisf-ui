# Lisää sovitus of a radio play names its series and broadcaster and adds the kuunnelma tag

- **Spec:** `tests/admin/adaptation-add.spec.ts`
- **Page:** `/works/:id`, new adaptation dialog
- **Role:** admin
- **Data:** work 325 (Maailmojen sota); the API's answer is made up
- **Checks:** preview of a radio play
- **Code:** `74fbf2f4`

**Aim:** a radio play names its series and broadcaster.

**Steps:**

1. Fetch the play: the preview has the series, the channel and the tag *kuunnelma*.
