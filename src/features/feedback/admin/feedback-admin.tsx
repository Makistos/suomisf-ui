import "./feedback-admin.css";

import { useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ConfirmDialog } from "primereact/confirmdialog";

import { adminFeedbackList } from "../feedback-api";
import { FeedbackKind, KIND_SHORT, STATUS_LABEL, StatusFilter } from "../types";
import { FeedbackAdminMessage } from "./feedback-admin-message";
import { KIND_CHIP, parseAdminState, STATUS_CHIP, withAdminState } from "./feedback-admin-state";

const FILTERS: StatusFilter[] = ["open", "unread", "read", "replied", "done", "all"];
const KINDS: FeedbackKind[] = ["data", "bug", "other"];
const date = (iso: string) => new Date(iso).toLocaleString("fi-FI", { day: "numeric", month: "numeric", hour: "numeric", minute: "2-digit" });

/** Palaute: the admins' list of messages and the open one (feedback.md 3), the first tool on the new admin page. */
export const FeedbackAdmin = () => {
    const [params, setParams] = useSearchParams();
    const state = parseAdminState(params);
    const update = (changes: Parameters<typeof withAdminState>[1]) =>
        setParams(withAdminState(new URLSearchParams(window.location.search), changes));
    const list = useQuery({
        queryKey: ["feedback", "admin", "list", state.status, state.kind, state.page],
        queryFn: () => adminFeedbackList({ status: state.status, kind: state.kind, page: state.page }),
        placeholderData: keepPreviousData,
    });
    const data = list.data;
    const pages = data ? Math.max(1, Math.ceil(data.total / 50)) : 1;
    return (
        <div className="fba">
            <ConfirmDialog />
            <div className="fba-filters">
                <span role="group" aria-label="Tila">
                    {FILTERS.map(f => (
                        <button key={f} type="button" aria-pressed={state.status === f} onClick={() => update({ status: f })}>
                            {STATUS_CHIP[f]} {data ? data.counts[f] : ""}
                        </button>
                    ))}
                </span>
                <span role="group" aria-label="Aihe">
                    <button type="button" aria-pressed={state.kind === ""} onClick={() => update({ kind: "" })}>Kaikki aiheet</button>
                    {KINDS.map(k => (
                        <button key={k} type="button" aria-pressed={state.kind === k} onClick={() => update({ kind: k })}>{KIND_CHIP[k]}</button>
                    ))}
                </span>
            </div>
            <div className="fba-split">
                <div className="fba-list">
                    {list.isError && <p className="fba-err" role="alert">Viestejä ei saatu haettua.</p>}
                    {data && data.rows.length === 0 && <p className="fba-muted">Ei viestejä tällä rajauksella.</p>}
                    <ul>
                        {(data?.rows ?? []).map(r => (
                            <li key={r.id} data-feedback={r.id} className={r.id === state.open ? "fba-on" : undefined}>
                                <button type="button" aria-current={r.id === state.open} onClick={() => update({ open: r.id })}>
                                    <span className="fba-row-top">
                                        <span><span className={`fba-status fba-st-${r.status}`}>{STATUS_LABEL[r.status]}</span> · {KIND_SHORT[r.kind]}</span>
                                        <span>{date(r.created)}</span>
                                    </span>
                                    <b>{r.page_title ?? r.first_line}</b>
                                    <span className="fba-ex">
                                        {r.page_title ? r.first_line : r.sender.user ? r.sender.user.name : `vieras · ${r.sender.has_email ? "sähköposti" : "ei sähköpostia"}`}
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                    {pages > 1 && (
                        <nav className="fba-paging" aria-label="Sivut">
                            <button type="button" disabled={state.page <= 1} onClick={() => update({ page: state.page - 1 })}>‹ Edellinen</button>
                            <span>{state.page} / {pages}</span>
                            <button type="button" disabled={state.page >= pages} onClick={() => update({ page: state.page + 1 })}>Seuraava ›</button>
                        </nav>
                    )}
                </div>
                <div className="fba-detail">
                    {state.open
                        ? <FeedbackAdminMessage key={state.open} id={state.open} onDeleted={() => update({ open: null })} />
                        : <p className="fba-muted">Valitse viesti listasta.</p>}
                </div>
            </div>
        </div>
    );
};
