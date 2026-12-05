// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MAX_UPLOAD_HEIGHT, capToHeight, jpegName, prepareCoverUpload } from './prepare-cover-upload';

const file = (name: string, type: string, size: number) =>
    new File([new Uint8Array(size)], name, { type });

const stubBitmap = (width: number, height: number) =>
    vi.stubGlobal('createImageBitmap', vi.fn<() => Promise<unknown>>().mockResolvedValue({ width, height, close: vi.fn<() => void>() }));

/** A fake canvas that records its size and the toBlob arguments. */
const stubCanvas = () => {
    const canvas = {
        width: 0,
        height: 0,
        getContext: () => ({ fillRect: vi.fn<() => void>(), drawImage: vi.fn<() => void>() }),
        toBlob: vi.fn<(cb: (b: Blob | null) => void, type?: string, quality?: number) => void>(
            cb => cb(new Blob([new Uint8Array(10)], { type: 'image/jpeg' }))),
    };
    vi.spyOn(document, 'createElement').mockReturnValue(canvas as unknown as HTMLCanvasElement);
    return canvas;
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
        const canvas = stubCanvas();
        const out = await prepareCoverUpload(file('IMG_1.jpg', 'image/jpeg', 5000));
        expect([canvas.width, canvas.height]).toEqual([1500, 2000]);
        expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), 'image/jpeg', 0.95);
        expect(out.name).toBe('IMG_1.jpg');
        expect(out.type).toBe('image/jpeg');
    });

    it('converts a PNG to JPEG without resizing it', async () => {
        stubBitmap(400, 600);
        const canvas = stubCanvas();
        const out = await prepareCoverUpload(file('kuva.png', 'image/png', 5000));
        expect([canvas.width, canvas.height]).toEqual([400, 600]);
        expect(out.name).toBe('kuva.jpg');
    });

    it('gives a readable error when the image cannot be decoded', async () => {
        vi.stubGlobal('createImageBitmap', vi.fn<() => Promise<ImageBitmap>>().mockRejectedValue(new Error('x')));
        await expect(prepareCoverUpload(file('a.heic', 'image/heic', 5000)))
            .rejects.toThrow('Kuvaa ei voitu lukea');
    });
});
