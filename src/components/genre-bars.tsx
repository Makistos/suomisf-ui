import { useState } from "react";
import { getGenreColors } from "@features/genre/utils/genre-colors";

export interface GenreCount { abbr: string; name: string; works: number }

interface GenreBarsProps {
    /** Most first. */
    genres: GenreCount[];
    /** The page's class prefix: `${prefix}-gbar`, `${prefix}-track`, `${prefix}-link`. */
    prefix: string;
    /** The picked genre's abbreviation, "" for none. */
    picked: string;
    /** Called with the genre to show, or "" to clear. */
    onPick: (abbr: string) => void;
    /** Show this many until "N genreä kaikkiaan" is opened; all when left out. */
    shown?: number;
}

const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");

/**
 * The identity pages' Genret bars. With two or more genres each bar is a filter, as on the publisher page (#90, #99): a click
 * shows only that genre, a second click clears it, one at a time; the picked one stays in view among the shown ones.
 */
export const GenreBars = ({ genres, prefix, picked, onPick, shown }: GenreBarsProps) => {
    const [all, setAll] = useState(false);
    const filter = genres.length > 1;
    const most = Math.max(1, ...genres.map(g => g.works));
    const visible = all || shown === undefined ? genres : genres.filter((g, i) => i < shown || g.abbr === picked);
    return (
        <>
            {visible.map(g => {
                const bar = (
                    <>
                        <span>{g.name}</span>
                        <span className={`${prefix}-track`} aria-hidden="true">
                            <i style={{ width: `${(g.works / most) * 100}%`, background: getGenreColors([g.abbr])[0] ?? "#6C757D" }} />
                        </span>
                        <b>{n(g.works)}</b>
                    </>
                );
                return filter ? (
                    <button type="button" className={`${prefix}-gbar`} key={g.abbr} aria-pressed={picked === g.abbr}
                        title={picked === g.abbr ? "Poista genrerajaus" : `Näytä vain: ${g.name}`}
                        onClick={() => onPick(picked === g.abbr ? "" : g.abbr)}>
                        {bar}
                    </button>
                ) : <div className={`${prefix}-gbar`} key={g.abbr}>{bar}</div>;
            })}
            {shown !== undefined && genres.length > shown && (
                <button type="button" className={`${prefix}-link`} aria-expanded={all} onClick={() => setAll(!all)}>
                    {all ? "Näytä vähemmän" : `${genres.length} genreä kaikkiaan`}
                </button>
            )}
        </>
    );
};
