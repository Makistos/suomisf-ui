import type { FeedbackKind, StatusFilter } from "../types";

// The admin tool's URL words (feedback.md 3): ?tyokalu=palaute&tila=avoimet&aihe=tiedot&viesti=123&sivu=2
export const STATUS_WORDS: [string, StatusFilter][] = [
    ["avoimet", "open"], ["lukematta", "unread"], ["luettu", "read"], ["vastattu", "replied"], ["valmis", "done"], ["kaikki", "all"],
];
export const STATUS_CHIP: Record<StatusFilter, string> = {
    open: "Avoimet", unread: "Lukematta", read: "Luettu", replied: "Vastattu", done: "Valmis", all: "Kaikki",
};
export const KIND_WORDS: [string, FeedbackKind][] = [["tiedot", "data"], ["bugit", "bug"], ["muut", "other"]];
export const KIND_CHIP: Record<FeedbackKind, string> = { data: "Tiedot", bug: "Bugit", other: "Muut" };

export interface AdminState { status: StatusFilter; kind: FeedbackKind | ""; open: number | null; page: number }

export const parseAdminState = (p: URLSearchParams): AdminState => ({
    status: STATUS_WORDS.find(([w]) => w === p.get("tila"))?.[1] ?? "open",
    kind: KIND_WORDS.find(([w]) => w === p.get("aihe"))?.[1] ?? "",
    open: Number(p.get("viesti")) || null,
    page: Math.max(1, Number(p.get("sivu")) || 1),
});

/** The URL with the changes; the tool's own `tyokalu` and anything else stays. A new filter starts from page 1. */
export const withAdminState = (p: URLSearchParams, changes: Partial<AdminState>): URLSearchParams => {
    const s = { ...parseAdminState(p), ...changes };
    if ("status" in changes || "kind" in changes) s.page = changes.page ?? 1;
    const next = new URLSearchParams(p);
    const set = (key: string, value: string | null) => (value ? next.set(key, value) : next.delete(key));
    set("tila", s.status === "open" ? null : STATUS_WORDS.find(([, v]) => v === s.status)![0]);
    set("aihe", s.kind ? KIND_WORDS.find(([, v]) => v === s.kind)![0] : null);
    set("viesti", s.open ? String(s.open) : null);
    set("sivu", s.page > 1 ? String(s.page) : null);
    return next;
};

export const mailtoHref = (email: string) =>
    `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent("Re: palautteesi SF-Bibliografiaan")}`;
