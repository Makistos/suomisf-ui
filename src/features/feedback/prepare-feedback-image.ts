/**
 * Shrinks a picture in the browser before it is sent (feedback.md): production's web front accepts 1 MB per request, and phone photos
 * and screenshots are several megabytes. The server checks and re-saves it again.
 */
export const MAX_SIDE = 2000;
/** Under nginx's 1 MB with room for the multipart wrapping. */
export const UPLOAD_LIMIT = 900 * 1024;

/** Width and height with the longer side at most `max`, never enlarged. */
export const fitWithin = (width: number, height: number, max = MAX_SIDE) => {
    const longest = Math.max(width, height);
    if (longest <= max) return { width, height };
    const scale = max / longest;
    return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
};

export interface Attempt { type: "image/png" | "image/jpeg"; quality: number; scale: number }

/** The tries, best first: PNG (screenshots) only for a PNG, then JPEG at lower quality and size. */
const attempts = (png: boolean): Attempt[] => [
    ...(png ? [{ type: "image/png" as const, quality: 1, scale: 1 }] : []),
    { type: "image/jpeg", quality: 0.85, scale: 1 },
    { type: "image/jpeg", quality: 0.7, scale: 1 },
    { type: "image/jpeg", quality: 0.7, scale: 0.75 },
    { type: "image/jpeg", quality: 0.6, scale: 0.5 },
    { type: "image/jpeg", quality: 0.5, scale: 0.35 },
];

/** The first try that fits under `limit`; when none does, the smallest (the server then says it is too big). */
export const shrinkToLimit = async (encode: (a: Attempt) => Promise<Blob | null>, png: boolean, limit = UPLOAD_LIMIT) => {
    let last: { blob: Blob; attempt: Attempt } | null = null;
    for (const attempt of attempts(png)) {
        const blob = await encode(attempt);
        if (!blob) continue;
        last = { blob, attempt };
        if (blob.size <= limit) return last;
    }
    if (!last) throw new Error("Kuvan käsittely ei onnistunut.");
    return last;
};

const stem = (name: string) => name.replace(/\.[^./\\]*$/, "") || "kuva";

/** A picture under UPLOAD_LIMIT, at most MAX_SIDE px. Throws a Finnish Error if the browser can't read it. */
export const prepareFeedbackImage = async (file: File): Promise<File> => {
    let bitmap: ImageBitmap;
    try {
        bitmap = await createImageBitmap(file); // applies a phone photo's EXIF orientation
    } catch {
        throw new Error(`Kuvaa ${file.name} ei voitu lukea. Käytä JPEG-, PNG- tai WebP-kuvaa.`);
    }
    const base = fitWithin(bitmap.width, bitmap.height);
    const encode = async ({ type, quality, scale }: Attempt) => {
        const width = Math.max(1, Math.round(base.width * scale));
        const height = Math.max(1, Math.round(base.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return null;
        if (type === "image/jpeg") {
            ctx.fillStyle = "#fff"; // JPEG has no transparency
            ctx.fillRect(0, 0, width, height);
        }
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(bitmap, 0, 0, width, height);
        return new Promise<Blob | null>(resolve => canvas.toBlob(resolve, type, quality));
    };
    try {
        const { blob, attempt } = await shrinkToLimit(encode, file.type === "image/png");
        return new File([blob], `${stem(file.name)}.${attempt.type === "image/png" ? "png" : "jpg"}`, { type: attempt.type });
    } finally {
        bitmap.close();
    }
};
