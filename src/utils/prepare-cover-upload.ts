/**
 * Prepares a cover image in the browser before it is uploaded.
 *
 * The server makes the stored 500 px high cover (with a sharper resize
 * than the canvas gives). Here we only turn PNG screenshots and other
 * formats into the JPEG the backend accepts, and shrink large phone
 * photos to fit production's 1 MB request limit; the server shrinks them
 * a further 2-4x, so this canvas resize doesn't show in the stored cover.
 */

/** Taller images are shrunk to this height before upload, in pixels. */
export const MAX_UPLOAD_HEIGHT = 2000;
const JPEG_QUALITY = 0.95;
/** Under production nginx's 1 MB per request, with room for the multipart wrapping. */
export const UPLOAD_LIMIT = 900 * 1024;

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

/** Tries, best first: [height cap, JPEG quality]. 1000 px still leaves the server a 2x shrink. */
const ATTEMPTS: [number, number][] = [
    [MAX_UPLOAD_HEIGHT, JPEG_QUALITY], [MAX_UPLOAD_HEIGHT, 0.9], [1500, 0.9], [1000, 0.9], [1000, 0.8],
];

/**
 * Returns the file to upload: a JPEG at most MAX_UPLOAD_HEIGHT pixels
 * high and, when it can be, at most UPLOAD_LIMIT bytes. A JPEG within
 * both is sent as is; otherwise the first try that fits, or the smallest
 * (the server then answers that it is too big). Throws an Error with a
 * Finnish message if the browser can't read the image (e.g. HEIC on
 * Android).
 */
export const prepareCoverUpload = async (file: File): Promise<File> => {
    let bitmap: ImageBitmap;
    try {
        // createImageBitmap applies the EXIF orientation of phone photos.
        bitmap = await createImageBitmap(file);
    } catch {
        throw new Error('Kuvaa ei voitu lukea. Käytä JPEG- tai PNG-kuvaa.');
    }

    if (isJpeg(file) && bitmap.height <= MAX_UPLOAD_HEIGHT && file.size <= UPLOAD_LIMIT) {
        bitmap.close();
        // Keep the bytes, but make sure the name ends in .jpg/.jpeg:
        // the backend checks the extension.
        return /\.jpe?g$/i.test(file.name)
            ? file
            : new File([file], jpegName(file.name), { type: 'image/jpeg' });
    }

    const encode = (cap: number, quality: number) => {
        const { width, height } = capToHeight(bitmap.width, bitmap.height, cap);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return Promise.resolve(null);
        // JPEG has no transparency: put PNG covers on white, not black.
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, width, height);
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(bitmap, 0, 0, width, height);
        return new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
    };

    let smallest: Blob | null = null;
    try {
        for (const [cap, quality] of ATTEMPTS) {
            const blob = await encode(cap, quality);
            if (!blob) continue;
            if (!smallest || blob.size < smallest.size) smallest = blob;
            if (blob.size <= UPLOAD_LIMIT) break;
        }
    } finally {
        bitmap.close();
    }
    if (!smallest) {
        throw new Error('Kuvan käsittely ei onnistunut.');
    }
    return new File([smallest], jpegName(file.name), { type: 'image/jpeg' });
};
