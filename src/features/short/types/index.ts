import { Edition } from "../../edition/types";
import { Issue } from "../../issue/types";
import { Genre } from "../../genre/types";
import { Contribution } from '../../../types/contribution';
import { SfTag } from "../../tag";
import { Language } from "../../../types/language";
import { Awarded } from "@features/award";


export interface ShortType {
    id: number;
    name: string;
}
export interface Short {
    id: number;
    title: string;
    orig_title: string;
    lang: Language;
    pubyear: string;
    type: ShortType;
    order_num: number;
    notes: string | null;
    editions: Edition[];
    issues: Issue[];
    genres: Genre[];
    contributors: Contribution[];
    tags: SfTag[];
    awards: Awarded[];
    /** Its links; the adaptation links among them show in Sovitukset, not in the link list. */
    links?: ShortLink[];
}

export interface ShortLink {
    link: string;
    description: string | null;
}

export interface ShortForm {
    id: number | null,
    title: string,
    orig_title: string,
    lang: Language | null,
    pubyear: string,
    type: ShortType | null,
    notes: string,
    genres: Genre[],
    contributors: Contribution[],
    tags: Pick<SfTag, "id" | "name" | "type">[],
    links: ShortLink[]
}