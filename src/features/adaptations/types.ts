/** Who holds an adaptation's links: the page whose Sovitukset section and dialogs these are. */
export type AdaptationOwner = { kind: 'work' | 'bookseries' | 'story'; id: number | string };

/** The series or story a work's line comes from (GET works/:id/adaptations). */
export interface AdaptationVia { kind: 'bookseries' | 'story'; id: number; name: string }

/** One adaptation of a work, as GET /api/adaptations and /api/works/:id/adaptations give it. */
export interface AdaptationLine {
    /** "tmdb:movie/841", "wikipedia:fi:Dyyni_(vuoden_1984_elokuva)", "wikidata:Q114819" or, for an IMDb link matching
     * nothing, "imdb:tt0087182". */
    key: string;
    /** 'ep': one episode of a TV series (Moment of Fear: The Accomplice); 'rad': a radio play, one play or a series. */
    kind: 'film' | 'tv' | 'ep' | 'rad' | null;
    title_fi: string | null;
    orig_title: string | null;
    /** The series an episode or a radio play belongs to. */
    series?: string | null;
    year_start: number | null;
    year_end: number | null;
    running: boolean;
    directors: string[];
    channels: string[];
    /** Edit data only: `inherited`, a series or story of the work holds the link (also when the work holds it too), edited on
     * its page; `own`, the page's owner holds it. */
    links: { source: AdaptationSource; url: string; inherited?: boolean; own?: boolean }[];
    /** False for an item not read yet or whose read failed, and for an IMDb-only line. */
    read: boolean;
    /** The details came from TMDb: show the TMDb credit. */
    tmdb_data: boolean;
    /** Fields an admin typed by hand over the source's (Muokkaa sovituksia). */
    overridden?: OverrideField[];
    /** The row the overrides are stored on. */
    target?: { source: AdaptationSource; source_id: string };
    /** On a work: the series (nearest first) or story whose link is in the line; null for the work's own line. */
    via?: AdaptationVia | null;
}

export type AdaptationSource = 'tmdb' | 'wikipedia' | 'wikidata' | 'imdb' | 'elonet' | 'archive';

/** The fields Muokkaa sovituksia may override (backend OVERRIDE_FIELDS). */
export type OverrideField = 'kind' | 'title_fi' | 'orig_title' | 'series' | 'directors' | 'channels' | 'year_start' | 'year_end' | 'running';
export type Overrides = Partial<Pick<AdaptationLine, OverrideField>>;

/** A line as GET works/:id/adaptations/edit gives it. */
export interface EditableAdaptationLine extends AdaptationLine {
    /** The values the sources give, before overrides. */
    source_data: Required<Overrides>;
    /** The overrides stored on the line's own row. */
    overrides: Overrides;
    /** Works showing this adaptation through that row. */
    work_count: number;
}

/** A work on the Sovitukset page. */
export interface AdaptationWork {
    owner_kind: 'work';
    id: number;
    title: string;
    pubyear: number | null;
    author_str: string | null;
    genres: { abbr: string; name: string }[];
    bookseries: { id: number; name: string } | null;
    cover: { image_src: string; thumb_src: string } | null;
    lines: AdaptationLine[];
}

/** A book series on the Sovitukset page: its own lines; filters use its works' authors, genres and years. */
export interface AdaptationSeries {
    owner_kind: 'bookseries';
    id: number;
    name: string;
    genres: { abbr: string; name: string }[];
    /** Its works' authors as stored ("Black, Holly & DiTerlizzi, Tony"); may be empty. */
    authors: string[];
    years: number[];
    /** Every work of the series and its sub-series, in series order. */
    works: { id: number; title: string; pubyear: number | null }[];
    /** The cover of its first book that has one (lowest year, then series order), as a work's; null when none has one. */
    cover: { image_src: string; thumb_src: string } | null;
    lines: AdaptationLine[];
}

/** A short story on the Sovitukset page: its own lines; filters use its own authors, genres and year. */
export interface AdaptationStory {
    owner_kind: 'story';
    id: number;
    title: string;
    pubyear: number | null;
    /** Its authors as stored ("King, Stephen"), for the author filter. */
    authors: string[];
    /** The authors joined as a work's author_str ("King, Stephen & Straub, Peter"): its author heading. */
    author_str: string;
    genres: { abbr: string; name: string }[];
    /** The collections containing it, by year. */
    collections: { id: number; title: string; pubyear: number | null }[];
    lines: AdaptationLine[];
}

/** An item of GET /api/adaptations. */
export type AdaptationItem = AdaptationWork | AdaptationSeries | AdaptationStory;
