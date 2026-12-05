/**
 * Prepares a cover image in the browser before it is uploaded.
 *
 * The server makes the stored 500 px high cover (with a sharper resize
 * than the canvas gives). Here we only turn PNG screenshots and other
 * formats into the JPEG the backend accepts, and shrink very large phone
 * photos so they upload quickly; the server shrinks them a further ~4x,
 * so this canvas resize doesn't show in the stored cover.
 */

/** Taller images are shrunk to this height before upload, in pixels. */
export const MAX_UPLOAD_HEIGHT = 2000;
const JPEG_QUALITY = 0.95;

const isJpeg = (file: File) =>
    file.type === 'image/jpeg' || /\.jpe?g$/i.test(file.name);

/** The file name with its extension replaced by .jpg. */
export const jpegName = (name: string): string => {
    const stem = name.replace(/\.[^./\\]*$/, '') || 'kansikuva';
    return `${stem}.jpg`;
};

/** Width and height shrunk to at most `max` high; smaller sizes as is. */
export const capToHeight = (width: number, height: number, max = MAX_UPLOAD_HEIGHT) =>
    height <= max
        ? { width, height }
        : { width: Math.max(1, Math.round(width * max / height)), height: max };

/**
 * Returns the file to upload: a JPEG at most MAX_UPLOAD_HEIGHT pixels
 * high. A JPEG within that height is sent as is. Throws an Error
 * with a Finnish message if the browser can't read the image (e.g. HEIC
 * on Android).
 */
export const prepareCoverUpload = async (file: File): Promise<File> => {
    let bitmap: ImageBitmap;
    try {
        // createImageBitmap applies the EXIF orientation of phone photos.
        bitmap = await createImageBitmap(file);
    } catch {
        throw new Error('Kuvaa ei voitu lukea. Käytä JPEG- tai PNG-kuvaa.');
    }

    if (isJpeg(file) && bitmap.height <= MAX_UPLOAD_HEIGHT) {
        bitmap.close();
        // Keep the bytes, but make sure the name ends in .jpg/.jpeg:
        // the backend checks the extension.
        return /\.jpe?g$/i.test(file.name)
            ? file
            : new File([file], jpegName(file.name), { type: 'image/jpeg' });
    }

    const { width, height } = capToHeight(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        bitmap.close();
        throw new Error('Kuvan käsittely ei onnistunut.');
    }
    // JPEG has no transparency: put PNG covers on white, not black.
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>(resolve =>
        canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY));
    if (!blob) {
        throw new Error('Kuvan käsittely ei onnistunut.');
    }
    return new File([blob], jpegName(file.name), { type: 'image/jpeg' });
};
