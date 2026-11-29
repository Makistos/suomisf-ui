import { ReactElement, RefObject, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery } from "@tanstack/react-query";
import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import type { Work } from "@features/work/types";
import type { Edition } from "@features/edition/types";
import { WorkCard } from "./work-card";
import { placeBelow, placeCard } from "./place-card";

const OPEN_MS = 300;
const CLOSE_MS = 200;
const EDGE = 8;
const SCROLL_PX = 20;
// a touch that moves further than this is a swipe, not a tap
const TAP_PX = 10;

// One card at a time across the page: opening one closes the one before.
let current: { owner: object; close: () => void } | null = null;

interface HoverCardProps {
    workId: number;
    fallback: { title: string; author?: string };
    /** The printing a latest-additions cover stands for. */
    added?: Edition;
    /** The cover link: hovering it (or the first tap on a touch screen) opens the card. */
    children: ReactElement;
    /** The title link: keyboard focus on it opens the card. */
    titleRef?: RefObject<HTMLAnchorElement | null>;
}

type Place = { left: number; top: number; side: "right" | "left" | "below"; width?: number; arrow?: number };

/** The work card next to a cover (docs/ui-redesign/pages/work-popup.md): hover after a pause, focus, or a first touch tap. */
export const HoverCard = ({ workId, fallback, added, children, titleRef }: HoverCardProps) => {
    const user = useMemo(() => getCurrenUser(), []);
    const [open, setOpen] = useState(false);
    const [touch, setTouch] = useState(false);
    const [place, setPlace] = useState<Place | null>(null);
    const anchor = useRef<HTMLSpanElement>(null);
    const popup = useRef<HTMLDivElement>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const touched = useRef(false);
    const tapFrom = useRef<{ x: number; y: number } | null>(null);
    const owner = useRef({});

    const close = useCallback(() => {
        clearTimeout(timer.current);
        setOpen(false);
        setPlace(null);
        if (current?.owner === owner.current) current = null;
    }, []);
    const show = useCallback((byTouch: boolean) => {
        clearTimeout(timer.current);
        if (current && current.owner !== owner.current) current.close();
        current = { owner: owner.current, close };
        setTouch(byTouch);
        setOpen(true);
    }, [close]);
    const later = (fn: () => void, ms: number) => {
        clearTimeout(timer.current);
        timer.current = setTimeout(fn, ms);
    };

    const { data, isError, isLoading } = useQuery<Work>({
        queryKey: ["work", String(workId)],
        queryFn: async () => (await getApiContent(`works/${workId}`, user)).data,
        enabled: open,
        // a hover card can't wait the app's three retries (~7 s) before saying the request failed
        retry: 1,
    });

    // placed once the card has a size; touch screens put it under the cover, across the window
    useLayoutEffect(() => {
        if (!open || !anchor.current || !popup.current) return;
        // the wrapper is display: contents, so measure the cover inside it
        const a = (anchor.current.firstElementChild ?? anchor.current).getBoundingClientRect();
        if (touch) {
            setPlace({ ...placeBelow(a, popup.current.offsetHeight, { width: window.innerWidth, height: window.innerHeight }), side: "below" });
        } else {
            const height = popup.current.offsetHeight;
            const placed = placeCard(a, { width: popup.current.offsetWidth, height }, { width: window.innerWidth, height: window.innerHeight });
            // the pointer stays at the cover's upper part even when the card was shifted
            setPlace({ ...placed, arrow: Math.min(Math.max(16, a.top + 34 - placed.top), height - 24) });
        }
    }, [open, touch, data, isError]);

    useEffect(() => {
        if (!open) return;
        const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
        const outside = (e: PointerEvent) => {
            const t = e.target as Node;
            if (!anchor.current?.contains(t) && !popup.current?.contains(t)) close();
        };
        // only a real scroll closes it: a scroll event can arrive just after opening (a tap scrolls the cover into view first)
        const from = window.scrollY;
        const scroll = () => { if (Math.abs(window.scrollY - from) > SCROLL_PX) close(); };
        // a scrolling element (the phone shelf) moves the cover away under a fixed card: close; scroll events don't bubble, so capture
        const inner = (e: Event) => { if (e.target !== document && e.target !== window) close(); };
        document.addEventListener("keydown", key);
        document.addEventListener("pointerdown", outside);
        window.addEventListener("scroll", scroll, { passive: true });
        document.addEventListener("scroll", inner, { capture: true, passive: true });
        return () => {
            document.removeEventListener("keydown", key);
            document.removeEventListener("pointerdown", outside);
            window.removeEventListener("scroll", scroll);
            document.removeEventListener("scroll", inner, { capture: true });
        };
    }, [open, close]);

    useEffect(() => {
        const el = titleRef?.current;
        if (!el) return;
        const focus = () => later(() => show(false), OPEN_MS);
        const blur = () => later(close, CLOSE_MS);
        el.addEventListener("focus", focus);
        el.addEventListener("blur", blur);
        return () => {
            el.removeEventListener("focus", focus);
            el.removeEventListener("blur", blur);
        };
    }, [titleRef, show, close]);

    useEffect(() => () => { clearTimeout(timer.current); if (current?.owner === owner.current) current = null; }, []);

    const mouse = (e: React.PointerEvent) => e.pointerType !== "touch";
    return (
        <>
            <span ref={anchor} className="wc-anchor" data-open={open || undefined}
                onPointerEnter={e => { if (mouse(e)) later(() => show(false), OPEN_MS); }}
                onPointerLeave={e => { if (mouse(e)) later(close, CLOSE_MS); }}
                onPointerDown={e => { touched.current = e.pointerType === "touch"; }}
                // the first tap on a touch screen opens the card: on its end, cancelling the click that would follow (a second tap
                // follows the link); the click check is for a browser that doesn't let touchend cancel it
                onTouchStart={e => { const t = e.changedTouches[0]; tapFrom.current = t ? { x: t.clientX, y: t.clientY } : null; }}
                onTouchMove={e => {
                    const t = e.changedTouches[0];
                    if (tapFrom.current && t && Math.hypot(t.clientX - tapFrom.current.x, t.clientY - tapFrom.current.y) > TAP_PX) tapFrom.current = null;
                }}
                onTouchEnd={e => {
                    // only a tap: a swipe, pinch or scroll that ends on a cover keeps the browser's own action
                    const tap = tapFrom.current !== null;
                    tapFrom.current = null;
                    if (tap && !open) {
                        e.preventDefault();
                        show(true);
                    }
                }}
                onClickCapture={e => {
                    if (touched.current && !open) {
                        e.preventDefault();
                        e.stopPropagation();
                        show(true);
                    }
                    touched.current = false;
                }}>
                {children}
            </span>
            {open && createPortal(
                <div ref={popup} className="wc-pop" data-side={place?.side ?? (touch ? "below" : undefined)}
                    style={{ position: "fixed", left: place?.left ?? 0, top: place?.top ?? 0, width: place?.width ?? (touch ? window.innerWidth - 2 * EDGE : undefined), zIndex: 1100,
                        visibility: place ? "visible" : "hidden", ["--wc-arrow" as string]: place?.arrow !== undefined ? `${place.arrow}px` : undefined }}
                    onPointerEnter={e => { if (mouse(e)) clearTimeout(timer.current); }}
                    onPointerLeave={e => { if (mouse(e)) later(close, CLOSE_MS); }}>
                    <WorkCard work={data} loading={isLoading} error={isError} fallback={{ id: workId, ...fallback }} added={added} user={user}
                        onClose={touch ? close : undefined} />
                </div>,
                document.body,
            )}
        </>
    );
};
