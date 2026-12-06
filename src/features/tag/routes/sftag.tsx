import { Link, useNavigate } from 'react-router-dom';
import React, { useState, useMemo, useRef } from 'react';
import { useParams } from "react-router-dom";
import { Controller, SubmitHandler, useForm } from "react-hook-form";

import { Button } from 'primereact/button';
import { ProgressSpinner } from "primereact/progressspinner";
import { SpeedDial } from 'primereact/speeddial';
import { Dialog } from 'primereact/dialog';
import { FormDialog } from "@components/forms/form-dialog";
import { FormTitle } from "@components/forms/form-field";
import { classNames } from "primereact/utils";
import { AutoComplete } from 'primereact/autocomplete';
import { ConfirmDialog } from 'primereact/confirmdialog';

import { getCurrenUser } from '@services/auth-service';
import { WorkList } from '@features/work';
import { ShortsList } from '@features/short';
import { SfTagProps } from '../types';
import { SfTagForm } from '../components/sftag-form';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Toast } from 'primereact/toast';
import { getTag } from '@api/tag/get-tag';
import { getSimilarTagWorks, getSimilarTags } from '@api/tag/get-similar-tags';
import { Checkbox } from 'primereact/checkbox';
import { TagGroup } from '../components/sftag-group';
import { SimilarTagsEditor } from '../components/similar-tags-editor';
import { mergeTags } from '@api/tag/merge-tags';
import { Tag } from 'primereact/tag';
import { tagTypeToClass, tagTypeToSeverity } from '../components/tag-type-to-severity';
import { deleteTag } from '@api/tag/delete-tag';
import { filterTags } from '@api/tag/filter-tags';
import _ from 'lodash';
import { getShortTypes } from '@features/short/utils/get-short-types';
import { TabPanel, TabView } from 'primereact/tabview';
import { Card } from 'primereact/card';
import { isAdmin, User } from '@features/user';
import { LoadError } from "@components/load-error";
import { htmlToText, safeHtml } from "@utils/safe-html";


// Short story types that are articles rather than fiction (Artikkeli,
// Esipuhe, Jälkisanat). Used only for the summary counts; the tabs
// themselves are generated per story type.
const ARTICLE_STORY_TYPES = [7, 8, 9];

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

export const SFTag = (_props: SfTagProps) => {
    const params = useParams();
    const [displayChangeName, setDisplayChangeName] = useState(false);
    const [displayMerge, setDisplayMerge] = useState(false);
    const [displayDelete, setDisplayDelete] = useState(false);
    const user = useMemo(() => { return getCurrenUser() }, []);
    const navigate = useNavigate();
    const toastRef = useRef<Toast>(null);

    const dialogFuncMap: Record<string, React.Dispatch<React.SetStateAction<boolean>>> = {
        'displayChangeName': setDisplayChangeName,
        'displayMerge': setDisplayMerge,
        'displayDelete': setDisplayDelete
    }

    const queryClient = useQueryClient();

    const onSpeeddialClick = (name: string) => {
        dialogFuncMap[`${name}`](true);
    }

    const onHide = (name: string) => {
        dialogFuncMap[`${name}`](false);
    }

    const dialItems = [
        {
            label: 'Muokkaa',
            icon: 'fa-solid fa-pen-to-square',
            command: () => {
                onSpeeddialClick('displayChangeName');
            }
        },
        {
            label: 'Yhdistä',
            icon: 'fa-solid fa-object-ungroup',
            command: () => {
                onSpeeddialClick('displayMerge');
            }
        },
        {
            label: 'Poista',
            icon: 'fa-solid fa-trash-can',
            command: () => {
                const linked = (data?.works?.length ?? 0) + (data?.stories?.length ?? 0) + (data?.articles?.length ?? 0) + (data?.bookseries?.length ?? 0);
                if (linked > 0) {
                    setDisplayDelete(true);
                } else {
                    deleteTagFunc();
                }
            }
        }
    ]

    const { isLoading, data, error: loadError, refetch: reloadMain } = useQuery({
        queryKey: ['tags', params.tagid],
        queryFn: () => getTag(Number(params.tagid), user)
    })
    const { data: similarTags } = useQuery({
        queryKey: ['tags', params.tagid, 'similar'],
        queryFn: () => getSimilarTags(Number(params.tagid), user)
    })
    // Works of the similar tags too, each once, with the tags they match.
    const [withSimilar, setWithSimilar] = useState(false);
    const { data: similarWorks, isLoading: similarWorksLoading } = useQuery({
        queryKey: ['tags', params.tagid, 'similar', 'works'],
        queryFn: () => getSimilarTagWorks(Number(params.tagid), user),
        enabled: withSimilar,
    })

    const deleteTagFunc = () => {
        if (data) {
            deleteTag(data.id);
            queryClient.invalidateQueries({ queryKey: ['tags'] });
            navigate(-1);
        }
    }

    const onTagSubmit = (status: boolean, message: string) => {
        queryClient.invalidateQueries({ queryKey: ["tags"] });
        if (status) {
            toastRef.current?.show({ severity: 'success', summary: 'Tallentaminen onnistui', detail: 'Tietojen päivitys onnistui', life: 4000 });
        } else {
            toastRef.current?.show({ severity: 'error', summary: 'Tietojen tallentaminen epäonnistui', detail: message, life: 6000 });
        }
        onHide('displayChangeName');
    }

    if (loadError || (data && !data.id)) {
        return <LoadError error={loadError} notFoundTitle="Asiasanaa ei löytynyt" onRetry={() => reloadMain()} />;
    }

    return (
        <main className="sftag-page">
            <Toast ref={toastRef} />

            <ConfirmDialog
                visible={displayDelete}
                onHide={() => setDisplayDelete(false)}
                message={`Asiasana on liitetty ${(data?.works?.length ?? 0) + (data?.stories?.length ?? 0) + (data?.articles?.length ?? 0) + (data?.bookseries?.length ?? 0)} kohteeseen. Haluatko silti poistaa sen?`}
                header="Vahvista poisto"
                icon="pi pi-exclamation-triangle"
                acceptLabel="Poista"
                rejectLabel="Peruuta"
                acceptClassName="p-button-danger"
                accept={deleteTagFunc}
                reject={() => setDisplayDelete(false)}
            />

            {isAdmin(user) && (
                <SpeedDial
                    model={dialItems}
                    direction="up"
                    className="fixed-dial"
                    showIcon="pi pi-plus"
                    hideIcon="pi pi-times"
                    buttonClassName="p-button-primary"
                />
            )}

            {isLoading ? (
                <div className="flex justify-content-center">
                    <ProgressSpinner />
                </div>
            ) : (
                data && (
                    <div className="grid">
                        {/* Header Section */}
                        <div className="col-12">
                            <Card className="shadow-3">
                                <div className="grid">
                                    <div className="col-12 lg:col-9">
                                        <div className="flex-column">
                                            <h1 className="text-4xl font-bold m-0">{data.name}</h1>
                                            <Tag value={data?.type?.name}
                                                severity={data ? tagTypeToSeverity(data) : undefined}
                                                className={data ? tagTypeToClass(data) : undefined}
                                            />
                                            {data.description && (
                                                <div className="mt-3 line-height-3 html-content"
                                                    dangerouslySetInnerHTML={safeHtml(data.description)}>
                                                </div>
                                            )}
                                            {similarTags && similarTags.length > 0 && (
                                                <div className="mt-4">
                                                    <h2 className="text-sm uppercase text-600 mt-0 mb-2">
                                                        Samankaltaiset asiasanat
                                                    </h2>
                                                    <TagGroup tags={similarTags} overflow={12} showOneCount={false} />
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Stats on right side */}
                                    <div className="col-12 lg:col-3">
                                        <div className="flex flex-column gap-4">
                                            <div className="flex flex-column gap-2">
                                                <h3 className="text-sm uppercase text-600 m-0">Teoksia</h3>
                                                <span className="text-xl">{data.works?.length}</span>
                                            </div>
                                            <div className="flex flex-column gap-2">
                                                <h3 className="text-sm uppercase text-600 m-0">Novelleja</h3>
                                                <span className="text-xl">
                                                    {(data.stories ?? []).filter(s => !ARTICLE_STORY_TYPES.includes(s.type?.id)).length}
                                                </span>
                                            </div>
                                            <div className="flex flex-column gap-2">
                                                <h3 className="text-sm uppercase text-600 m-0">Artikkeleita</h3>
                                                <span className="text-xl">
                                                    {(data.stories ?? []).filter(s => ARTICLE_STORY_TYPES.includes(s.type?.id)).length}
                                                </span>
                                            </div>
                                            {(data.bookseries?.length ?? 0) > 0 && (
                                                <div className="flex flex-column gap-2">
                                                    <h3 className="text-sm uppercase text-600 m-0">Kirjasarjoja</h3>
                                                    <span className="text-xl">{data.bookseries!.length}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </div>

                        {/* Main Content */}
                        <div className="col-12">
                            <TabView className="shadow-2" scrollable>
                                {[
                                    <TabPanel key="works" header="Teokset" leftIcon="pi pi-book">
                                        <div className="card min-w-full">
                                            {similarTags && similarTags.length > 0 && (
                                                <div className="flex align-items-center gap-2 mb-3">
                                                    <Checkbox inputId="tag-with-similar" checked={withSimilar}
                                                        onChange={e => setWithSimilar(!!e.checked)} />
                                                    <label htmlFor="tag-with-similar">
                                                        Näytä myös samankaltaisten asiasanojen teokset
                                                    </label>
                                                </div>
                                            )}
                                            {withSimilar ? (
                                                similarWorksLoading ? <ProgressSpinner /> :
                                                    similarWorks && <WorkList works={similarWorks} />
                                            ) : data.works &&
                                                <WorkList works={data?.works} />
                                            }
                                        </div>
                                    </TabPanel>,
                                    // One tab per short story type (Novelli, Runo,
                                    // Artikkeli, ...), mirroring the person page.
                                    ...getShortTypes(data.stories ?? []).map((shortType) => {
                                        const typeShorts = (data.stories ?? [])
                                            .filter((s) => s.type?.id === shortType.id)
                                            .sort((a, b) => a.title.localeCompare(b.title));
                                        return (
                                            <TabPanel key={`storytype-${shortType.id}`}
                                                header={`${shortType.name} (${typeShorts.length})`}
                                                leftIcon="pi pi-file">
                                                <div className="card min-w-full">
                                                    <ShortsList shorts={typeShorts} anthology hideType />
                                                </div>
                                            </TabPanel>
                                        );
                                    })
                                ]}
                            </TabView>
                        </div>

                        {(data.bookseries?.length ?? 0) > 0 && (
                            <div className="col-12">
                                <Card className="shadow-2">
                                    <h2 className="text-xl mt-0">Kirjasarjat</h2>
                                    <ul className="list-none p-0 m-0 flex flex-column gap-2">
                                        {data.bookseries!.map(b => (
                                            <li key={b.id}><Link to={`/bookseries/${b.id}`}>{b.name}</Link></li>
                                        ))}
                                    </ul>
                                </Card>
                            </div>
                        )}

                        {/* Dialogs */}
                        <FormDialog
                            header={<FormTitle action="Muokkaa asiasanaa" name={data?.name} />} visible={displayChangeName} onHide={() => onHide('displayChangeName')}
                            className="w-full xl:w-6"
                        >
                            <SfTagForm tagId={(data && data.id) ? data.id : null}
                                onSubmitCallback={onTagSubmit} />
                            {/* Saved as soon as changed, not with the form above. */}
                            <div className="mt-5 pt-4 border-top-1 surface-border">
                                <SimilarTagsEditor tagId={data.id} />
                            </div>
                        </FormDialog>
                        <Dialog
                            header="Yhdistä asiasana" visible={displayMerge} onHide={() => onHide('displayMerge')}
                            className="w-full xl:w-4"
                        >
                            <MergeTagsDialog tagId={params.tagid} user={user}
                                onDone={() => onHide('displayMerge')} />
                        </Dialog>
                    </div>
                )
            )}
        </main>
    );
};
