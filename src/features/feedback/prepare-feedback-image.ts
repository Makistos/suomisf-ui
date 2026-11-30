/**
 * Shrinks a picture in the browser before it is sent (feedback.md): the server's web front accepts 1 MB per request,
 * and phone photos are several megabytes. The server checks and re-saves it again.
 */
export const MAX_SIDE = 2000;
const JPEG_QUALITY = 0.85;

/** Width and height with the longer side at most `max`, never enlarged. */
export const fitWithin = (width: number, height: number, max = MAX_SIDE) => {
    const longest = Math.max(width, height);
    if (longest <= max) return { width, height };
    const scale = max / longest;
    return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
};

const stem = (name: string) => name.replace(/\.[^./\\]*$/, "") || "kuva";

/** A JPEG (a PNG stays PNG, for sharp screenshots) at most MAX_SIDE px. Throws a Finnish Error if the browser can't read it. */
export const prepareFeedbackImage = async (file: File): Promise<File> => {
    let bitmap: ImageBitmap;
    try {
        bitmap = await createImageBitmap(file); // applies a phone photo's EXIF orientation
    } catch {
        throw new Error(`Kuvaa ${file.name} ei voitu lukea. Käytä JPEG-, PNG- tai WebP-kuvaa.`);
    }
    const { width, height } = fitWithin(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
        bitmap.close();
        throw new Error("Kuvan käsittely ei onnistunut.");
    }
    const png = file.type === "image/png";
    if (!png) {
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, width, height);
    }
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const type = png ? "image/png" : "image/jpeg";
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, type, JPEG_QUALITY));
    if (!blob) throw new Error("Kuvan käsittely ei onnistunut.");
    return new File([blob], `${stem(file.name)}.${png ? "png" : "jpg"}`, { type });
};
