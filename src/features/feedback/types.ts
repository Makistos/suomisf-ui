// Palaute (docs/ui-redesign/pages/feedback.md): what the API returns.

export type FeedbackKind = "data" | "bug" | "other";
export type FeedbackStatus = "unread" | "read" | "replied" | "done";
export type PageKind = "work" | "edition" | "person" | "short" | "magazine" | "issue" | "publisher" | "bookseries" | "pubseries"
    | "award" | "tag";

export const KIND_LABEL: Record<FeedbackKind, string> = {
    data: "Virhe tai puute tiedoissa", bug: "Bugi sivustossa", other: "Muu palaute",
};
export const KIND_SHORT: Record<FeedbackKind, string> = { data: "Tiedot", bug: "Bugi", other: "Muu" };
/** The admins' words for the statuses. */
export const STATUS_LABEL: Record<FeedbackStatus, string> = {
    unread: "Lukematta", read: "Luettu", replied: "Vastattu", done: "Valmis",
};
/** The sender's words: they don't need to know whether an admin has opened it. */
export const USER_STATUS_LABEL: Record<FeedbackStatus, string> = {
    unread: "Odottaa", read: "Odottaa", replied: "Vastattu", done: "Käsitelty",
};

export interface FeedbackImage { id: number; image_src: string; thumb_src: string | null }
export interface FeedbackEntry {
    id: number; from_admin: boolean; author: string | null; text: string; created: string; images: FeedbackImage[];
}
export interface PageRef { page_kind: string | null; page_id: number | null; page_title: string | null; page_url: string | null }

export interface MyFeedbackRow {
    id: number; kind: FeedbackKind; status: FeedbackStatus; page_title: string | null; page_url: string | null;
    created: string; last_activity: string; first_line: string; unseen_replies: number;
}
export interface MyFeedback extends PageRef { id: number; kind: FeedbackKind; status: FeedbackStatus; created: string; entries: FeedbackEntry[] }

export interface AdminFeedbackRow {
    id: number; kind: FeedbackKind; status: FeedbackStatus; created: string; page_title: string | null; first_line: string;
    sender: { user: { id: number; name: string | null } | null; has_email: boolean };
}
export type StatusFilter = "open" | FeedbackStatus | "all";
export interface AdminFeedbackList {
    total: number; page: number; rows: AdminFeedbackRow[];
    counts: Record<StatusFilter, number>;
}
export interface AdminFeedback extends PageRef {
    id: number; kind: FeedbackKind; status: FeedbackStatus; created: string; email: string | null;
    user: { id: number; name: string | null } | null; entries: FeedbackEntry[];
    admin_notes: string | null; admin_notes_by: string | null; admin_notes_at: string | null;
    status_by: string | null; status_at: string | null;
    personal_data_removed_at: string | null; personal_data_removed_by: string | null;
}
export interface FeedbackCounts { unseen_replies: number; unread?: number; by_status?: Record<FeedbackStatus, number> }
