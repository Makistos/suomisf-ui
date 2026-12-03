import { forwardRef, MouseEvent, PointerEvent, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { Galleria } from "primereact/galleria";

import { coverUrl, thumbUrl } from "@utils/cover-url";
import type { CoverItem } from "../utils/work-facts";
import type { ImageType } from "../../../types/image";
import type { CoverTarget } from "./cover-tools";
import "./cover-gallery.css";

type CoverMenu = (e: MouseEvent, t: CoverTarget) => void;

/**
 * A cover in the gallery: a printing's (CoverItem, with its admin menu) or one with no printing, such as a magazine issue's.
 */
export type GalleryItem = { image: Pick<ImageType, "id" | "image_src" | "thumb_src">; caption: string } & Partial<Pick<CoverItem, "edition">>;
const isPrinting = (c: GalleryItem): c is CoverItem => !!c.edition;

/** Pixels a mouse moves before a press counts as a drag (pan), not a click (zoom). */
const DRAG_FROM = 4;
/** The zoomed view's limits: share of the screen's width (the arrows sit at the edges), free pixels above and below. */
const ZOOM_MAX_WIDTH = 0.92;
const ZOOM_MARGIN = 16;

/**
 * The gallery's image. A click zooms to the original file's own size (at least twice the fitted size, so a small file
 * zooms too) centred on the point clicked, and a second click zooms out; Enter and Space do the same at the centre.
 * Zoomed, the view grows to the zoomed image as far as the screen allows, so a cover that fits is shown whole; a bigger one
 * scrolls: a mouse drag pans it, touch and wheels scroll it natively.
 * Keyed by image, so moving to another cover starts fitted.
 */
const ZoomableCover = ({ c, onCoverMenu }: { c: GalleryItem; onCoverMenu?: CoverMenu }) => {
    // zoomed image width; the view's size (the zoomed image, as far as the screen allows); the clicked point as a fraction
    const [zoom, setZoom] = useState<{ w: number; vw: number; vh: number; fx: number; fy: number } | null>(null);
    const view = useRef<HTMLDivElement>(null);
    const drag = useRef<{ id: number; x: number; y: number; left: number; top: number; moved: boolean } | null>(null);
    const dragged = useRef(false);
    useLayoutEffect(() => {
        const v = view.current;
        const img = v?.querySelector("img");
        if (!zoom || !v || !img) return;
        v.scrollLeft = zoom.fx * img.offsetWidth - v.clientWidth / 2;
        v.scrollTop = zoom.fy * img.offsetHeight - v.clientHeight / 2;
    }, [zoom]);
    const toggle = (e: MouseEvent<HTMLButtonElement>) => {
        // the click that ends a drag pans, not zooms (a keyboard click, detail 0, never ends one)
        if (dragged.current && e.detail !== 0) { dragged.current = false; return; }
        if (zoom) { setZoom(null); return; }
        const img = e.currentTarget.querySelector("img");
        if (!img) return;
        const r = img.getBoundingClientRect();
        // detail 0: Enter or Space, not a pointer, so the centre
        const at = (pos: number, start: number, size: number) => e.detail === 0 ? 0.5 : Math.min(1, Math.max(0, (pos - start) / size));
        const w = Math.max(img.naturalWidth, r.width * 2);
        // room left by the caption, the thumbnails and the gallery's padding, which stay as they are
        const around = (img.closest(".p-galleria")?.getBoundingClientRect().height ?? r.height) - r.height;
        setZoom({
            w,
            vw: Math.min(w, window.innerWidth * ZOOM_MAX_WIDTH),
            vh: Math.min(w * r.height / r.width, window.innerHeight - around - ZOOM_MARGIN),
            fx: at(e.clientX, r.left, r.width), fy: at(e.clientY, r.top, r.height),
        });
    };
    const down = (e: PointerEvent<HTMLDivElement>) => {
        const v = view.current;
        dragged.current = false;
        if (!zoom || !v || e.pointerType !== "mouse" || e.button !== 0) return;
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, left: v.scrollLeft, top: v.scrollTop, moved: false };
    };
    const move = (e: PointerEvent<HTMLDivElement>) => {
        const d = drag.current, v = view.current;
        if (!d || !v) return;
        const dx = e.clientX - d.x, dy = e.clientY - d.y;
        if (!d.moved && Math.abs(dx) + Math.abs(dy) < DRAG_FROM) return;
        // captured only once it is a drag: capturing at press would retarget a plain click away from the button
        if (!d.moved) { d.moved = true; v.setPointerCapture(d.id); }
        v.scrollLeft = d.left - dx;
        v.scrollTop = d.top - dy;
    };
    const up = () => {
        dragged.current = !!drag.current?.moved;
        drag.current = null;
    };
    return (
        <div ref={view} className={`wn-zoom-view${zoom ? " wn-zoomed" : ""}`} style={zoom ? { width: zoom.vw, height: zoom.vh } : undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <button type="button" className="wn-zoom-btn" aria-pressed={!!zoom} aria-label={zoom ? "Pienennä kuva" : "Suurenna kuva"}
                style={zoom ? { width: zoom.w } : undefined} onClick={toggle}>
                <img className="wn-gallery-img" src={coverUrl(c.image)} alt={`Kansikuva: ${c.caption}`} draggable={false}
                    onContextMenu={e => isPrinting(c) && onCoverMenu?.(e, { image: c.image, imageEdition: c.edition.id, addTo: c.edition.id })} />
            </button>
        </div>
    );
};

export interface CoverGalleryHandle {
    /** Opens the gallery on these covers at the given one. */
    open: (covers: GalleryItem[], at: number) => void;
}

/**
 * Full-screen gallery of covers (the work's, or one table row's): the full-size image with its printing as the caption,
 * arrows and thumbnails to move between covers. One instance per page.
 *
 * Galleria renders nothing while it has no covers, and when its content (a Portal) mounts already open, its transition
 * skips onEntering, which adds the dark overlay and the z-index: the white controls were then invisible on the page and
 * the admin SpeedDial sat on top of them. So it is mounted with the work's covers from the start, and a row's covers are
 * swapped in before show() runs.
 */
export const CoverGallery = forwardRef<CoverGalleryHandle, { initial: GalleryItem[]; onCoverMenu?: CoverMenu }>(({ initial, onCoverMenu }, ref) => {
    const galleria = useRef<Galleria>(null);
    // Mounted with the work's covers, so Galleria's content and Portal are in the page before the first open.
    const [covers, setCovers] = useState<GalleryItem[]>(initial);
    const [index, setIndex] = useState(0);
    // Counts open requests; each one shows the gallery once its covers have rendered.
    const [opens, setOpens] = useState(0);
    useImperativeHandle(ref, () => ({
        open: (items, at) => {
            setCovers(items);
            setIndex(at);
            setOpens(n => n + 1);
        },
    }), []);
    useEffect(() => {
        if (opens > 0) galleria.current?.show();
    }, [opens]);
    // Galleria has no dismissable mask: a click anywhere but the image (and its zoomed view), a button or the thumbnail
    // strip closes it.
    const onMaskClick = (e: MouseEvent<HTMLDivElement>) => {
        if (!(e.target as Element).closest("img, button, .wn-zoomed, .p-galleria-thumbnail-container")) galleria.current?.hide();
    };
    return (
        <Galleria ref={galleria} value={covers} activeIndex={index} onItemChange={e => setIndex(e.index)}
            // Without wrap-around a single cover's arrows are disabled, so they don't promise other covers.
            fullScreen circular={covers.length > 1} showItemNavigators pt={{ mask: { onClick: onMaskClick } }} showThumbnails={covers.length > 1} numVisible={Math.max(1, Math.min(covers.length, 7))}
            className="wn-gallery" style={{ maxWidth: "min(92vw, 900px)" }}
            item={(c: GalleryItem) => <ZoomableCover key={c.image.id} c={c} onCoverMenu={onCoverMenu} />}
            thumbnail={(c: GalleryItem) => <img className="wn-gallery-thumb" src={thumbUrl(c.image)} alt="" />}
            caption={(c: GalleryItem) => <span className="wn-gallery-cap">{c.caption}</span>} />
    );
});
CoverGallery.displayName = "CoverGallery";
