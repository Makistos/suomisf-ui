import "./edition-rows.css";

import { Fragment, useState } from "react";
import { Link } from "react-router-dom";

import { getGenreColors } from "@features/genre/utils/genre-colors";
import { thumbUrl } from "@utils/cover-url";
import { coverTiles, decadeGroups, EditionRow, isForeign, printingNote, yearGroups } from "./edition-rows-utils";

type PersonBrief = EditionRow["translators"][number];
const personName = (p: PersonBrief) =>
    p.alt_name || (p.name.includes(", ") ? p.name.split(", ").reverse().join(" ") : p.name);
/** "Le Guin, Ursula K. & Halme, Jukka (toim.)" → "Ursula K. Le Guin & Jukka Halme (toim.)" */
const naturalAuthors = (s: string | null | undefined) => {
    if (!s) return "";
    const editor = /\s*\(toim\.\)$/.test(s);
    return s.replace(/\s*\(toim\.\)$/, "").split(" & ").map(p => (p.includes(", ") ? p.split(", ").reverse().join(" ") : p)).join(" & ")
        + (editor ? " (toim.)" : "");
};
const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");

const People = ({ people, sep = " & " }: { people: PersonBrief[]; sep?: string }) => (
    <>{people.map((p, i) => <Fragment key={p.id}>{i > 0 && sep}<Link to={`/people/${p.id}`}>{personName(p)}</Link></Fragment>)}</>
);

const Mark = ({ e }: { e: EditionRow }) => (
    e.owned ? <i className="pi pi-star-fill er-mark" role="img" aria-label="Omistat tämän painoksen" title="Omistat tämän painoksen" />
        : e.wishlisted ? <i className="pi pi-bookmark-fill er-mark er-wish" role="img" aria-label="Muistilistallasi" title="Muistilistallasi" />
            : null
);

/**
 * One printing, as the old edition lines read but linked (owner, 2026-11-26), with the work's book series as in the book index
 * (2026-11-27): "Ursula K. Le Guin: Maameren velho (A Wizard of Earthsea, 1968). Maameren tarinat 1. Suom. Kristiina Rikman."
 * and genres on the right.
 */
const Row = ({ e, showYear, series, showPublisher }: { e: EditionRow; showYear: boolean; series?: number; showPublisher?: boolean }) => {
    const w = e.work;
    const note = printingNote(e);
    const editor = /\(toim\.\)/.test(w?.author_str ?? "");
    // a few printings have an empty title in the data: the work's title then, never a blank row
    const title = e.title?.trim() || w?.title || "Nimetön";
    // on its own series' page a row gives the number in front, not the series again (pubseries.md)
    const own = series !== undefined && e.pubseries?.id === series;
    return (
        <li className="er-row">
            <p className="er-line">
                {own && e.pubseriesnum !== null && <span className="er-num">{e.pubseriesnum}.</span>}
                <Mark e={e} />
                {w && (w.authors.length > 0 || w.author_str) && (
                    <><span className="er-a">{w.authors.length > 0 && !editor ? <People people={w.authors} /> : naturalAuthors(w.author_str)}</span>: </>
                )}
                <Link className="er-t" to={`/editions/${e.id}`}>{title}</Link>
                {e.subtitle && <span className="er-sub"> {e.subtitle}</span>}
                {w && isForeign(e) && <span className="er-orig"> (<i>{w.orig_title}</i>{w.pubyear ? `, ${w.pubyear}` : ""})</span>}
                {". "}
                {note && <span className="er-note">{note}. </span>}
                {w?.bookseries && (
                    <span className="er-bser">
                        {w.bookseries.partof && <><Link to={`/bookseries/${w.bookseries.partof.id}`}>{w.bookseries.partof.name}</Link> › </>}
                        <Link to={`/bookseries/${w.bookseries.id}`}>{w.bookseries.name}</Link>{w.bookseriesnum ? ` ${w.bookseriesnum}` : ""}.{" "}
                    </span>
                )}
                {e.translators.length > 0 && <span className="er-tr">Suom. <People people={e.translators} sep=", " />. </span>}
                {e.pubseries && !own && <span className="er-ser"><Link to={`/pubseries/${e.pubseries.id}`}>{e.pubseries.name}</Link>{e.pubseriesnum ? ` ${e.pubseriesnum}` : ""}. </span>}
                {showPublisher && e.publisher && <span className="er-pub"><Link to={`/publishers/${e.publisher.id}`}>{e.publisher.name}</Link> </span>}
                {showYear && <span className="er-y">{e.pubyear ?? "?"}.</span>}
            </p>
            <span className="er-genres">{(w?.genres ?? []).map(g => (
                <span className="er-gdot" key={g.abbr}><i style={{ background: getGenreColors([g.abbr])[0] ?? "#6C757D" }} />{g.name}</span>
            ))}</span>
        </li>
    );
};

/** A cover, or a plain cloth binding when there is none or it fails to load (as on the other identity pages). */
const Cover = ({ e }: { e: EditionRow }) => {
    const [failed, setFailed] = useState<string | null>(null);
    const src = e.cover ? thumbUrl({ image_src: e.cover.image_src, thumb_src: e.cover.thumb_src ?? undefined }) : null;
    if (!src || failed === src) return <span className="er-cloth" aria-hidden="true" />;
    return <img src={src} alt="" loading="lazy" onError={() => setFailed(src)} />;
};

interface Props {
    editions: EditionRow[];
    /** Year headings ("1976 · 42 painosta") when the list is sorted by year; otherwise the year ends each row. */
    byYear: boolean;
    /** Decade headings ("1970-luku") instead, for a long list in publication order; the year still ends each row. */
    byDecade?: boolean;
    /** The publisher series whose page this is: its rows show their number instead of the series. */
    series?: number;
    /** each row names its publisher (a list that mixes publishers) */
    showPublisher?: boolean;
    /** The same printings as a cover grid (the "Kannet" button). */
    covers?: boolean;
}

/** "28 painosta, 1985–2012" under a cover several printings share; the year under a cover of its own. */
const tileYears = (t: ReturnType<typeof coverTiles>[number]) => {
    const years = t.first === null ? "" : t.first === t.last ? String(t.first) : `${t.first}–${t.last}`;
    return t.count > 1 ? `${n(t.count)} painosta${years ? `, ${years}` : ""}` : years;
};

/**
 * A list of printings, one a row, text first; or their covers, each cover file once (owner, 2026-11-26: many reprints share a
 * scan). Identity style, tokens of its own so any page can use it.
 */
export const EditionRows = ({ editions, byYear, byDecade = false, series, covers = false, showPublisher = false }: Props) => {
    if (covers) {
        // no year headings here: a shared cover spans years, which its caption gives instead
        return (
            <div className="er">
                <ul className="er-covers">
                    {coverTiles(editions).map(t => (
                        <li key={t.edition.id}>
                            <Link to={`/editions/${t.edition.id}`}><Cover e={t.edition} /><span className="er-ct">
                                {series !== undefined && t.edition.pubseries?.id === series && t.edition.pubseriesnum !== null && `${t.edition.pubseriesnum}. `}
                                {t.edition.title?.trim() || t.edition.work?.title || "Nimetön"}</span></Link>
                            <span className="er-ca">{naturalAuthors(t.edition.work?.author_str)}</span>
                            {tileYears(t) && <span className="er-ca er-cy">{tileYears(t)}</span>}
                        </li>
                    ))}
                </ul>
            </div>
        );
    }
    if (byDecade) {
        return (
            <div className="er">
                {decadeGroups(editions).map(g => (
                    <section key={g.key} aria-label={g.label}>
                        <h3 className="er-year">{g.label}<small>{n(g.rows.length)} {g.rows.length === 1 ? "kirja" : "kirjaa"}</small></h3>
                        <ul className="er-rows">{g.rows.map(e => <Row key={e.id} e={e} showYear series={series} />)}</ul>
                    </section>
                ))}
            </div>
        );
    }
    const groups = byYear ? yearGroups(editions) : [{ key: "all", year: null, rows: editions }];
    return (
        <div className="er">
            {groups.map(g => (
                <section key={g.key} aria-label={byYear ? String(g.year ?? "Vuosi ei tiedossa") : undefined}>
                    {byYear && <h3 className="er-year">{g.year ?? "Vuosi ei tiedossa"}<small>{n(g.rows.length)} {g.rows.length === 1 ? "painos" : "painosta"}</small></h3>}
                    <ul className="er-rows">{g.rows.map(e => <Row key={e.id} e={e} showYear={!byYear} series={series} showPublisher={showPublisher} />)}</ul>
                </section>
            ))}
        </div>
    );
};
