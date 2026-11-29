import "./work-card.css";

import { Link } from "react-router-dom";
import type { Work } from "@features/work/types";
import type { Edition } from "@features/edition/types";
import type { User } from "@features/user/types";
import type { Genre } from "@features/genre/types";
import { getGenreColors } from "@features/genre/utils/genre-colors";
import { safeHtml } from "@utils/safe-html";
import { addedText, authorsLine, awardsText, printingsText, showOriginal, userMark } from "./work-card-text";

interface WorkCardProps {
    work: Work | undefined;
    loading: boolean;
    error: boolean;
    /** What the list already knows, shown until the work arrives. */
    fallback: { id: number; title: string; author?: string };
    /** The printing a latest-additions cover stands for. */
    added?: Edition;
    user: User | null;
    /** Touch screens: the card gets a close button. */
    onClose?: () => void;
}

const naturalName = (p: { name: string; alt_name?: string | null }) =>
    p.alt_name || (p.name.includes(", ") ? p.name.split(", ").reverse().join(" ") : p.name);

/** A work's essentials for the hover card (docs/ui-redesign/pages/work-popup.md). */
export const WorkCard = ({ work, loading, error, fallback, added, user, onClose }: WorkCardProps) => {
    const title = work?.title ?? fallback.title;
    const close = onClose && <button type="button" className="wc-x" aria-label="Sulje" onClick={onClose}>×</button>;
    const open = <Link to={`/works/${fallback.id}`} className="wc-open">Avaa teossivu →</Link>;
    if (!work) {
        return (
            <div className="wc" role="dialog" aria-label={title}>
                {close}
                {fallback.author && <p className="wc-by">{fallback.author}</p>}
                <h3 className="wc-t">{title}</h3>
                <p className="wc-status" role="status">{error ? "Tietoja ei saatu haettua." : loading ? "Haetaan…" : ""}</p>
                <div className="wc-foot"><span />{open}</div>
            </div>
        );
    }
    const authors = authorsLine(work);
    const original = showOriginal(work);
    const genres = (work.genres ?? []) as Genre[];
    const awards = awardsText(work.awards);
    const editions = work.editions ?? [];
    const mark = userMark(editions, user);
    // the latest additions list leaves out the publisher: take the same printing from the work
    const printings = added ? addedText(editions.find(e => e.id === added.id) ?? added) : printingsText(editions);
    return (
        <div className="wc" role="dialog" aria-label={title}>
            {close}
            {authors.people.length > 0 && (
                <p className="wc-by">{authors.prefix}{authors.people.map((p, i) => (
                    <span key={p.id}>{i > 0 && " & "}<Link to={`/people/${p.id}`}>{naturalName(p)}</Link></span>
                ))}</p>
            )}
            <h3 className="wc-t">{title}</h3>
            {original && <p className="wc-orig">{work.orig_title}{work.pubyear ? `, ${work.pubyear}` : ""}</p>}
            <p className="wc-meta">
                {genres.map((g, i) => (
                    <span key={g.abbr}>{i > 0 && ", "}<i className="wc-dot" style={{ background: getGenreColors([g.abbr])[0] ?? "#6C757D" }} />{g.name}</span>
                ))}
                {work.bookseries && <>{genres.length > 0 && " · "}<Link to={`/bookseries/${work.bookseries.id}`}>{work.bookseries.name}</Link>
                    {work.bookseriesnum && ` ${work.bookseriesnum}`}</>}
                {!original && work.pubyear ? <>{(genres.length > 0 || work.bookseries) && " · "}{work.pubyear}</> : null}
                {awards && <><br /><span className="wc-awards">Palkittu: {awards}</span></>}
            </p>
            {work.description && <div className="wc-desc" dangerouslySetInnerHTML={safeHtml(work.description)} />}
            <div className="wc-foot">
                <span>
                    {mark === "owned" && <><i className="pi pi-star-fill wc-star" aria-hidden="true" /> Omistat{printings && " · "}</>}
                    {mark === "wishlisted" && <><i className="pi pi-bookmark-fill wc-wish" aria-hidden="true" /> Muistilistalla{printings && " · "}</>}
                    {printings}
                </span>
                {open}
            </div>
        </div>
    );
};
