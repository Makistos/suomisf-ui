// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MAX_UPLOAD_HEIGHT, UPLOAD_LIMIT, capToHeight, jpegName, prepareCoverUpload } from './prepare-cover-upload';

const file = (name: string, type: string, size: number) =>
    new File([new Uint8Array(size)], name, { type });

const stubBitmap = (width: number, height: number) =>
    vi.stubGlobal('createImageBitmap', vi.fn<() => Promise<unknown>>().mockResolvedValue({ width, height, close: vi.fn<() => void>() }));

/** Fake canvases; `size(height, quality)` gives each encoded blob's byte size. Records every encode. */
const stubCanvas = (size: (height: number, quality: number) => number = () => 10) => {
    const encodes: { width: number; height: number; quality: number }[] = [];
    vi.spyOn(document, 'createElement').mockImplementation(() => {
        const canvas = {
            width: 0,
            height: 0,
            getContext: () => ({ fillRect: vi.fn<() => void>(), drawImage: vi.fn<() => void>() }),
            toBlob: (cb: (b: Blob | null) => void, type?: string, quality = 1) => {
                expect(type).toBe('image/jpeg');
                encodes.push({ width: canvas.width, height: canvas.height, quality });
                cb(new Blob([new Uint8Array(size(canvas.height, quality))], { type: 'image/jpeg' }));
            },
        };
        return canvas as unknown as HTMLCanvasElement;
    });
    return encodes;
};

describe('jpegName', () => {
    it('replaces the extension', () => {
        expect(jpegName('IMG_0001.HEIC')).toBe('IMG_0001.jpg');
        expect(jpegName('kuva.png')).toBe('kuva.jpg');
    });
    it('adds one when missing', () => {
        expect(jpegName('1000012345')).toBe('1000012345.jpg');
    });
    it('falls back to a name for an empty stem', () => {
        expect(jpegName('.png')).toBe('kansikuva.jpg');
    });
});

describe('capToHeight', () => {
    it('scales a tall photo down to the cap', () => {
        expect(capToHeight(3000, 4000)).toEqual({ width: 1500, height: MAX_UPLOAD_HEIGHT });
    });
    it('leaves a smaller image as it is', () => {
        expect(capToHeight(200, 300)).toEqual({ width: 200, height: 300 });
    });
});

describe('prepareCoverUpload', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it('sends a small JPEG unchanged: the server enlarges it', async () => {
        stubBitmap(330, 300);
        const f = file('cover.jpg', 'image/jpeg', 1000);
        expect(await prepareCoverUpload(f)).toBe(f);
    });

    it('sends a JPEG at the cap unchanged', async () => {
        stubBitmap(1500, MAX_UPLOAD_HEIGHT);
        const f = file('cover.jpg', 'image/jpeg', 1000);
        expect(await prepareCoverUpload(f)).toBe(f);
    });

    it('renames a JPEG without a .jpg extension', async () => {
        stubBitmap(330, 500);
        const out = await prepareCoverUpload(file('photo', 'image/jpeg', 1000));
        expect(out.name).toBe('photo.jpg');
        expect(out.size).toBe(1000);
    });

    it('shrinks a JPEG taller than the cap', async () => {
        stubBitmap(3000, 4000);
        const encodes = stubCanvas();
        const out = await prepareCoverUpload(file('IMG_1.jpg', 'image/jpeg', 5000));
        expect(encodes).toEqual([{ width: 1500, height: 2000, quality: 0.95 }]);
        expect(out.name).toBe('IMG_1.jpg');
        expect(out.type).toBe('image/jpeg');
    });

    it('converts a PNG to JPEG without resizing it', async () => {
        stubBitmap(400, 600);
        const encodes = stubCanvas();
        const out = await prepareCoverUpload(file('kuva.png', 'image/png', 5000));
        expect(encodes).toEqual([{ width: 400, height: 600, quality: 0.95 }]);
        expect(out.name).toBe('kuva.jpg');
    });

    it('re-encodes a JPEG within the cap that is over the upload limit (production nginx takes 1 MB)', async () => {
        stubBitmap(1500, 2000);
        const encodes = stubCanvas();
        const out = await prepareCoverUpload(file('scan.jpg', 'image/jpeg', UPLOAD_LIMIT + 1));
        expect(encodes).toEqual([{ width: 1500, height: 2000, quality: 0.95 }]);
        expect(out.size).toBeLessThanOrEqual(UPLOAD_LIMIT);
    });

    it('steps down quality, then size, until the upload fits, staying at least 1000 px high when it can', async () => {
        stubBitmap(3000, 4000);
        // only 1500 px at 0.9 fits
        const encodes = stubCanvas((h, q) => (h <= 1500 && q <= 0.9 ? UPLOAD_LIMIT : UPLOAD_LIMIT + 1));
        const out = await prepareCoverUpload(file('IMG_2.jpg', 'image/jpeg', 8_000_000));
        expect(encodes.map(e => [e.height, e.quality])).toEqual([[2000, 0.95], [2000, 0.9], [1500, 0.9]]);
        expect(encodes[2].width).toBe(1125);
        expect(out.size).toBe(UPLOAD_LIMIT);
    });

    it('sends the smallest try when none fits: the server answers that it is too big', async () => {
        stubBitmap(3000, 4000);
        // every try is over the limit; 1000 px at 0.8 is the smallest (960,000 bytes)
        const encodes = stubCanvas((h, q) => Math.round(h * q * 1200));
        const out = await prepareCoverUpload(file('huge.jpg', 'image/jpeg', 8_000_000));
        expect(encodes.map(e => [e.height, e.quality])).toEqual([[2000, 0.95], [2000, 0.9], [1500, 0.9], [1000, 0.9], [1000, 0.8]]);
        expect(out.size).toBe(960_000);
    });

    it('gives a readable error when the image cannot be decoded', async () => {
        vi.stubGlobal('createImageBitmap', vi.fn<() => Promise<ImageBitmap>>().mockRejectedValue(new Error('x')));
        await expect(prepareCoverUpload(file('a.heic', 'image/heic', 5000)))
            .rejects.toThrow('Kuvaa ei voitu lukea');
    });
});
