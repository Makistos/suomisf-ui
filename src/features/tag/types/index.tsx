import { Work } from "../../work";
import { Article } from "../../article";
import { Short } from "../../short";

export interface TagType {
    id: number;
    name: string;
}

export interface SfTag {
    id: number;
    name: string;
    type_id: number;
    type?: TagType;
    description?: string;
    works?: Work[];
    stories?: Short[];
    articles?: Article[];
    bookseries?: { id: number; name: string }[];
    workcount?: number;
    storycount?: number;
    articlecount?: number;
    seriescount?: number;
    //magazines?: Magazine[];
    //people?: Person[];
    //issues?: Issue[];
}

export interface SfTagProps {
    id: number | null,
    tag?: SfTag,
    count?: number | null
}

export interface TagFormData {
    id: number | null,
    name: string,
    type: TagType | null,
    description: string
}
