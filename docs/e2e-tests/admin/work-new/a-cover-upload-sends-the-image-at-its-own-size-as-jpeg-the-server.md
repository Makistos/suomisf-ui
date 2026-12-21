# a cover upload sends the image at its own size as JPEG: the server makes the 500 px cover

- **Spec:** `tests/admin/work-new.spec.ts`
- **Page:** `/works/:id`, printing's covers dialog
- **Role:** admin
- **Data:** work 3407; the upload is answered by the test
- **Checks:** upload in the picture's own size as JPEG
- **Code:** `ebfbe437`

**Aim:** the cover reaches the server unshrunk, which makes the right size itself.

**Steps:**

1. Add a picture of 600 × 1200: the request has a JPEG 1200 px high.
