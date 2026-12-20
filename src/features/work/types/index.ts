import type { SfTag } from "@features/tag/types";
import { Bookseries } from "../../bookseries";
// import type { Country } from "../../../types/country";
import { Person } from "../../person/types";
import type { LinkType } from "../../../types/link";
import { Short } from "../../short/types";
import type { Awarded } from "../../award";
import { Pubseries } from "../../pubseries/types";
import { Edition } from "../../edition/types";
import { Language } from "../../../types/language";
// import { Contributable } from "../../../types/generic";
import { Contribution } from "../../../types/contribution";
export interface WorkType {
    id: number,
    name: string,
}

export interface OmnibusItem {
    work: Work,
    explanation?: string,
    order?: number,
}

interface Omnibus {
    omnibus: Work;
    work: Work;
    explanation: string;
    order_num: number;
}

export interface Work {
    [index: string]: any,
    author_str: string,
    authors: Person[],
    awards: Awarded[],
    bookseries: Bookseries,
    bookseriesnum: string,
    bookseriesorder: number,
    consists_of: Omnibus[],
    part_of: Omnibus[],
    descr_attr: string,
    description: string,
    editions: Edition[],
    id: number,
    imported_string: string,
    kirjasampo_imported?: string | null,
    /** The cover an admin picked for the work page (null = the first printing's). */
    cover_image_id?: number | null,
    language_name: Language,
    links: LinkType[],
    misc: string,
    orig_title: string,
    omnibus_description?: string,
    omnibus_items?: OmnibusItem[],
    pubseries: Pubseries,
    pubyear: number,
    stories: Short[],
    subtitle: string,
    title: string,
    translators: Person[],
    type: number,
    work_type: WorkType,
    contributions: Contribution[],
    /** A Kokoomateos's parts' tags, each once and none of its own (issue #111); empty for other works. Shown, never saved. */
    parts_tags?: SfTag[],
}

/** Props of the components that show one work (summary, details, tooltip). */
export interface WorkProps {
    work: Work,
    detailLevel?: string,
    orderField?: string,
    authorPrefix?: React.ReactNode
}

export interface WorkFormData {
    [index: string]: any,
    id: number | null,
    title: string,
    subtitle?: string,
    orig_title?: string,
    pubyear?: number | null,
    language?: Language | null,
    bookseries?: Bookseries | null,
    bookseriesnum?: string,
    bookseriesorder?: number | null,
    description?: string,
    descr_attr?: string,
    misc?: string,
    imported_string?: string,
    contributions: Contribution[],
    links: LinkType[],
    work_type: WorkType | null,
}