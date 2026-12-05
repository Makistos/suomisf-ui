/** One adaptation of a work, as GET /api/adaptations and /api/works/:id/adaptations give it. */
export interface AdaptationLine {
    /** "tmdb:movie/841", "wikidata:Q114819" or, for an IMDb link matching nothing, "imdb:tt0087182". */
    key: string;
    kind: 'film' | 'tv' | null;
    title_fi: string | null;
    orig_title: string | null;
    year_start: number | null;
    year_end: number | null;
    running: boolean;
    directors: string[];
    channels: string[];
    links: { source: 'tmdb' | 'wikidata' | 'imdb' | 'elonet' | 'archive'; url: string }[];
    /** False for an item not read yet or whose read failed, and for an IMDb-only line. */
    read: boolean;
    /** The details came from TMDb: show the TMDb credit. */
    tmdb_data: boolean;
}

/** A work on the Sovitukset page. */
export interface AdaptationWork {
    id: number;
    title: string;
    pubyear: number | null;
    author_str: string | null;
    genres: { abbr: string; name: string }[];
    bookseries: { id: number; name: string } | null;
    cover: { image_src: string; thumb_src: string } | null;
    lines: AdaptationLine[];
}
