import "./story-rows.css";

import { Fragment, ReactNode } from "react";
import { Link } from "react-router-dom";

import { getGenreColors } from "@features/genre/utils/genre-colors";
import { byRole, matchesPerson, Person, personName, publishedIn, StoryRowData } from "./story-rows-utils";
import { showsOriginal } from "@utils/original-title";

const FINNISH = 7;

const People = ({ people, highlight }: { people: Person[]; highlight?: string }) => (
    <>{people.map((p, i) => (
        <Fragment key={p.id}>{i > 0 && ", "}
            <Link to={`/people/${p.id}`}>{highlight && matchesPerson(p, highlight) ? <b>{personName(p)}</b> : personName(p)}</Link>
        </Fragment>
    ))}</>
);

interface Props {
    shorts: StoryRowData[];
    /** the type (Novelli, Artikkeli…) on the right, for a list that mixes types */
    showType?: (s: StoryRowData) => boolean;
    /** a searched person's name: shown in bold where it appears (short-index.md) */
    highlight?: string;
    /** places of publication shown before "ja N muuta" (the index: 3); all when not given */
    maxPlaces?: number;
    /** a line under a row, such as why it is in the results */
    note?: (s: StoryRowData) => ReactNode;
}

/**
 * Stories and articles as on the current lists: writers, title, (original title, year), translators, genres, and where each was
 * published (each book once, magazine issues); every name a link. An award marker when the story has won one.
 */
export const StoryRows = ({ shorts, showType, highlight, maxPlaces, note }: Props) => (
    <ul className="sr">
        {shorts.map(s => {
            const writers = byRole(s, 1);
            const translators = byRole(s, 2);
            const foreign = s.lang?.id !== FINNISH && showsOriginal(s.orig_title, s.title, s.lang?.id);
            const places = publishedIn(s, maxPlaces);
            return (
                <li className="sr-row" key={s.id}>
                    <div>
                        <p>
                            {writers.length > 0 && <><span className="sr-a"><People people={writers} highlight={highlight} /></span>: </>}
                            <Link className="sr-t" to={`/shorts/${s.id}`}>{s.title}</Link>
                            {(foreign || s.pubyear) && <span className="sr-o"> ({foreign && <i>{s.orig_title}</i>}{foreign && s.pubyear && ", "}{s.pubyear})</span>}
                            {s.awarded && <i className="pi pi-trophy sr-award" role="img" aria-label="Palkittu" title="Palkittu" />}
                        </p>
                        {(translators.length > 0 || places.shown.length > 0) && (
                            <p className="sr-p">
                                {translators.length > 0 && <>Suom. <People people={translators} highlight={highlight} />. </>}
                                {places.shown.length > 0 && <>Julkaistu: {places.shown.map((x, i) => (
                                    <Fragment key={x.key}>{i > 0 && ", "}<Link to={x.to}>{x.label}</Link></Fragment>
                                ))}{places.more > 0 && ` ja ${places.more} muuta`}.</>}
                            </p>
                        )}
                        {note?.(s)}
                    </div>
                    <span className="sr-right">
                        {showType?.(s) && <span>{s.type?.name}</span>}
                        {(s.genres ?? []).map(g => (
                            <span className="sr-gdot" key={g.abbr}><i style={{ background: getGenreColors([g.abbr])[0] ?? "#6C757D" }} />{g.name}</span>
                        ))}
                    </span>
                </li>
            );
        })}
    </ul>
);
