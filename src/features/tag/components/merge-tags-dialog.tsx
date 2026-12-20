import { useState } from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { Button } from "primereact/button";
import { AutoComplete } from "primereact/autocomplete";
import { classNames } from "primereact/utils";

import { mergeTags } from "@api/tag/merge-tags";
import { filterTags } from "@api/tag/filter-tags";
import { User } from "@features/user";
import { htmlToText } from "@utils/safe-html";

// Module-level: defined inside SFTag it was a new component type on every
// render, so the merge form was reset whenever the page re-rendered.
export const MergeTagsDialog = ({ tagId, user, onDone }:
    { tagId: string | undefined, user: User | null, onDone: () => void }) => {
    type TagTypeInfo = {
        id: number,
        name: string
    }
    const { control, handleSubmit } = useForm<Record<string, TagTypeInfo>>();
    const [filteredTags, setFilteredTags] = useState<any>(null);
    const mergeTagsSubmit: SubmitHandler<Record<string, TagTypeInfo>> = (data) => {
        const source = Number(data.name?.id);
        // Merging a tag into itself would delete it and all its links.
        if (source && tagId && source !== Number(tagId)) {
            mergeTags(Number(tagId), source, user);
        }
        onDone();
    }

    async function getTags(query: string) {
        try {
            const response = await filterTags(query, user);
            // The tag can't be merged with itself, so it is not offered.
            setFilteredTags(response.filter(
                (tag: TagTypeInfo) => tag.id !== Number(tagId)));
        } catch (e) {
            console.error(e);
        }
    }
    const searchTags = (event: any) => {
        getTags(event.query);
    }

    const searchText = (str: string) => {
        if (str.length > 300) {
            str = str.slice(0, 298);
            str = str + "...";
        }
        return htmlToText(str);
    }

    const tagTemplate = (item: any) => {
        return (
            <div>
                <span>{searchText(item.name)}</span>
            </div>
        )
    }
    return (
        <div className="grid col justify-content-center">
            <form onSubmit={handleSubmit(mergeTagsSubmit)}>
                <div className="grid col mt-3">
                    <span className="grid col">
                        <label htmlFor="name" >Yhdistettävä asiasana</label>
                        <Controller name="name" control={control}
                            render={({ field, fieldState }) => (
                                <AutoComplete
                                    inputId={field.name}
                                    value={field.value}
                                    field="name"
                                    onChange={(e) => field.onChange(e.value)}
                                    completeMethod={searchTags}
                                    suggestions={filteredTags}
                                    itemTemplate={tagTemplate}
                                    delay={800}
                                    minLength={2}
                                    scrollHeight="400px"
                                    className={classNames({ 'p-invalid': fieldState.error }, 'w-full')} />
                            )} />
                    </span>
                </div>
                <div className="grid col">
                    <Button type="submit" className="w-full justify-content-center">
                        Yhdistä
                    </Button>
                </div>
            </form>
        </div>
    )
}
