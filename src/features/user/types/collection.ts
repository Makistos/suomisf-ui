// Collection statistics shown on the profile page.

export type GenreData = {
    id: number
    abbr: string
    name: string
    count: number
}

export interface DistItem {
    id?: number;
    name: string;
    count: number;
}

export interface PublisherDistItem extends DistItem {
    // Counts per genre abbreviation; a book counts in each of its genres.
    genres?: Record<string, number>;
}

export interface YearCount {
    year: number;
    count: number;
    language_id: number | null;
    language_name: string | null;
}

export interface CollectionComposition {
    publisher_distribution: PublisherDistItem[];
    language_distribution: DistItem[];
    worktype_distribution: DistItem[];
    short_story_count: number;
    total_pages: number;
    shelf_width_meters: number;
    editions_by_year: YearCount[];
    origworks_by_year: YearCount[];
}
