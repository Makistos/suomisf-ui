import axios, { isAxiosError } from "axios";
import authHeader from "@services/auth-header";
import type {
    AdminFeedback, AdminFeedbackList, FeedbackCounts, FeedbackKind, FeedbackStatus, MyFeedback, MyFeedbackRow, StatusFilter,
} from "./types";

const api = (path: string) => import.meta.env.VITE_API_URL + path;

/** The backend's Finnish reason ({msg}), else a general one; the HTTP status rides along for the dialog. */
export class FeedbackError extends Error {
    constructor(message: string, readonly status?: number) { super(message); }
}
const fail = (err: unknown, fallback: string): never => {
    if (isAxiosError(err)) {
        const msg = (err.response?.data as { msg?: string } | undefined)?.msg;
        throw new FeedbackError(msg || fallback, err.response?.status);
    }
    throw new FeedbackError(fallback);
};
const call = async <T,>(fn: () => Promise<{ data: T }>, fallback: string): Promise<T> => {
    try {
        return (await fn()).data;
    } catch (err) {
        return fail(err, fallback);
    }
};
const headers = () => authHeader();

export interface SendBody {
    kind: FeedbackKind; text: string; email?: string;
    page_kind?: string; page_id?: number; page_title?: string; page_url?: string;
    /** the bot trap: always empty from people */
    website: string;
}

export const sendFeedback = (body: SendBody) =>
    call<{ id: number; upload_token: string | null }>(() => axios.post(api("feedback"), body, { headers: headers() }), "Viestin lähetys epäonnistui.");

export const uploadFeedbackImage = (id: number, file: File, opts: { token?: string | null; entryId?: number } = {}) => {
    const form = new FormData();
    form.append("file", file, file.name);
    if (opts.entryId !== undefined) form.append("entry_id", String(opts.entryId));
    const h: Record<string, string> = { ...headers() };
    if (opts.token) h["X-Upload-Token"] = opts.token;
    return call<{ id: number; image_src: string }>(() => axios.post(api(`feedback/${id}/images`), form, { headers: h }),
        `Kuvan ${file.name} lähetys epäonnistui.`);
};

export const myFeedback = () => call<MyFeedbackRow[]>(() => axios.get(api("feedback/mine"), { headers: headers() }), "Viestejä ei saatu haettua.");
export const myFeedbackOne = (id: number) =>
    call<MyFeedback>(() => axios.get(api(`feedback/mine/${id}`), { headers: headers() }), "Viestiä ei saatu haettua.");
export const addEntry = (id: number, text: string) =>
    call<{ id: number }>(() => axios.post(api(`feedback/${id}/entries`), { text }, { headers: headers() }), "Vastauksen lähetys epäonnistui.");
export const feedbackCounts = () => call<FeedbackCounts>(() => axios.get(api("feedback/counts"), { headers: headers() }), "");

export const adminFeedbackList = (params: { status: StatusFilter; kind?: FeedbackKind | ""; page: number }) =>
    call<AdminFeedbackList>(() => axios.get(api("feedback"), {
        headers: headers(), params: { status: params.status, ...(params.kind ? { kind: params.kind } : {}), page: params.page },
    }), "Viestejä ei saatu haettua.");
export const adminFeedback = (id: number) =>
    call<AdminFeedback>(() => axios.get(api(`feedback/${id}`), { headers: headers() }), "Viestiä ei saatu haettua.");
export const updateFeedback = (id: number, body: { status?: FeedbackStatus; admin_notes?: string }) =>
    call<{ id: number; status: FeedbackStatus }>(() => axios.put(api(`feedback/${id}`), body, { headers: headers() }), "Tallennus epäonnistui.");
export const removePersonalData = (id: number) =>
    call<{ id: number }>(() => axios.post(api(`feedback/${id}/remove-personal-data`), {}, { headers: headers() }), "Poisto epäonnistui.");
export const deleteFeedback = (id: number) =>
    call<{ id: number }>(() => axios.delete(api(`feedback/${id}`), { headers: headers() }), "Poisto epäonnistui.");
