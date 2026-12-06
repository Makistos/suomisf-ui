import { LinkType } from "../../../types/link";
import { Edition } from "../../edition/types";
import { Publisher } from "../../publisher/types";
import { Work } from "../../work";
import type { SfTag } from "../../tag/types";

export interface Bookseries {
    id: number;
    name: string;
    orig_name: string;
    description: string;
    important: boolean;
    image_src: string;
    image_attr: string;
    works: Work[];
    publisher: Publisher;
    editions: Edition[];
    links: LinkType[];
    partof: Bookseries | null;
    subseries: Bookseries[];
    tags?: SfTag[];
}

export interface BookseriesFormData {
    id: number | null
    name: string
    orig_name: string
    description: string
    important: boolean
    links: LinkType[]
    partof: Bookseries | null;
    tags: SfTag[];
}