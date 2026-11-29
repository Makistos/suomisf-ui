const EDGE = 8;

/** Where the work card goes: right of the cover if it fits, else left; shifted to stay within the window. */
export const placeCard = (
    anchor: DOMRect,
    card: { width: number; height: number },
    viewport: { width: number; height: number },
    gap = 12,
): { left: number; top: number; side: "right" | "left" } => {
    const right = anchor.right + gap;
    const side = right + card.width <= viewport.width - EDGE ? "right" : "left";
    const left = side === "right" ? right : Math.max(EDGE, anchor.left - gap - card.width);
    const top = Math.min(Math.max(EDGE, anchor.top - 20), viewport.height - card.height - EDGE);
    return { left, top: Math.max(EDGE, top), side };
};
