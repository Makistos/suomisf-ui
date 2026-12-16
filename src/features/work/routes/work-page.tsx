import React, { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";

import { DataView } from "primereact/dataview";
import { Tooltip } from "primereact/tooltip";
import { SpeedDial } from "primereact/speeddial";
import { Toast } from "primereact/toast";
import { useGlobalToast } from "@components/global-toast";
import { LoadError } from "@components/load-error";
import { confirmDialog, ConfirmDialog } from "primereact/confirmdialog";
import { FileUpload, FileUploadHandlerEvent } from "primereact/fileupload";
import { Dialog } from "primereact/dialog";
import { FormDialog } from "@components/forms/form-dialog";
import { FormTitle } from "@components/forms/form-field";
import { ProgressSpinner } from "primereact/progressspinner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SelectButton } from 'primereact/selectbutton';
import axios from "axios";

import { Edition, EditionDetails, EditionPrice } from "@features/edition";
import { getCurrenUser } from "@services/auth-service";
import { getApiContent, deleteApiContent } from "@services/user-service";
import { ShortsList } from "@features/short";
import { Work } from "../types";
import { WorkDetails } from "../components/work-details";
import { EditionForm } from "@features/edition/components/edition-form";
import { isAnthology } from "../utils/is-anthology";
import { WorkForm } from "../components/work-form";
import { isAdmin } from "@features/user";
import { SimilarWorks } from "../components/similar-works";
import authHeader from "@services/auth-header";
import { HttpStatusResponse } from "@services/user-service"
import { WorkShortsPicker } from "@features/short/components/shorts-picker";
import { WorkOmnibusPicker } from "../components/omnibus-picker";
import { WorkReadControl } from "../components/work-read-control";
import { EntityChanges } from "@features/changes/components/entity-changes";
import { groupSimilarEditions } from "@features/edition/utils/group-similar-editions";
import { combineEditions } from "@features/edition/utils/combine-editions";
import { deleteEditionImage } from "@api/edition/delete-edition-image";
import { ImageView } from "@utils/image-view";
import { prepareCoverUpload } from "@utils/prepare-cover-upload";
import { appearsIn } from "@utils/appears-in"
import { Card } from "primereact/card";
import { TabView, TabPanel } from "primereact/tabview";
import { TagGroup, KirjasampoTagImport, KirjasampoImportedNote } from "@features/tag";
import { GenreGroup } from "@features/genre";
import { AwardList } from "@features/award";
import { AwardedForm } from "@features/award/components/awarded-form";
import { AntikvaariProductPicker } from "../components/antikvaari-product-picker";
import { OwnerAdaptations, useOwnerAdaptations } from "../../adaptations/work-adaptations";
import { withoutAdaptationLinks } from "../../adaptations/utils/adaptation-links";
import { AddAdaptationDialog } from "../../adaptations/add-adaptation-dialog";
import { EditAdaptationsDialog } from "../../adaptations/edit-adaptations-dialog";
import { shownTags } from "../utils/work-facts";
export interface WorkProps {
    work: Work,
    detailLevel?: string,
    orderField?: string,
    authorPrefix?: React.ReactNode
}

const baseURL = "works/";

interface WorkPageProps {
    id?: string | null;
    editionId?: string | null;
}

export function useEffectiveWorkId(
    idFromProps?: string | null,
    editionId?: string | null,
) {
    let isEditionId = false;
    const location = useLocation();
    if (location.pathname.includes('editions')) {
        isEditionId = true;
    }

    const { itemId } = useParams<{ itemId?: string }>();
    const resolvedWorkId = idFromProps ?? itemId;

    // Always call useQuery, but conditionally enable it
    const {
        data: fetchedWorkId,
        isLoading,
        error,
        refetch,
    } = useQuery({
        queryKey: ['workIdFromEdition', resolvedWorkId],
        queryFn: async (): Promise<string> => {
            const editionIdToUse = isEditionId ? itemId : editionId;
            if (!editionIdToUse) {
                throw new Error('editionId is required to resolve workId');
            }
            const user = getCurrenUser();
            const response = await getApiContent(`editions/${editionIdToUse}/work`, user);
            return String(response.data);
        },
        enabled: isEditionId,
    });

    // If we have a resolved workId from props or params, return it immediately
    if (resolvedWorkId && !isEditionId) {
        return {
            workId: resolvedWorkId,
            isLoading: false,
            error: null,
            highlightEditionId: null,
            refetch,
        };
    }

    // Otherwise return the fetched workId from edition
    return {
        workId: fetchedWorkId,
        isLoading,
        error,
        highlightEditionId: isEditionId ? itemId : null,
        refetch,
    };
}

/** A readable reason for a failed cover upload. */
const uploadErrorMessage = (err: unknown): string => {
    if (axios.isAxiosError(err)) {
        if (err.response?.status === 413) {
            return 'Kuva on liian suuri.';
        }
        const msg = err.response?.data?.msg;
        if (typeof msg === 'string' && msg) return msg;
        return err.response ? `Palvelin vastasi ${err.response.status}.` : 'Yhteysvirhe.';
    }
    return err instanceof Error ? err.message : 'Tuntematon virhe.';
};

export const EditionListItem = ({ editions, work, onSubmitCallback, onUpload, onUploadError, highlightEditionId, editionPrice }: {
    editions: Edition[];
    work?: Work;
    onSubmitCallback: any;
    onUpload: any;
    onUploadError: (message: string) => void;
    highlightEditionId?: string | null;
    editionPrice?: EditionPrice;
}) => {
    const user = useMemo(() => { return getCurrenUser() }, []);
    const [currIdx, setCurrIdx] = useState(0);
    const edition = combineEditions(editions, user);

    const customSave = useCallback(async (event: FileUploadHandlerEvent) => {

        // Get the edition ID from the currently displayed image
        if (!edition) return;

        //const currentImage = edition.images[currIdx];
        //const targetEditionId = currentImage ? currentImage.edition_id : edition.id;
        const uploadUrl = `editions/${edition.id}/images`;

        try {
            // Phone photos are large and may not be JPEG.
            const file = await prepareCoverUpload(event.files[0]);
            const form = new FormData();
            form.append('file', file, file.name);
            await axios.post(import.meta.env.VITE_API_URL + uploadUrl, form, {
                headers: authHeader()
            });
            onUpload();
        } catch (err) {
            onUploadError(uploadErrorMessage(err));
        } finally {
            // Basic FileUpload: allow choosing a file again.
            event.options.clear();
        }
    }, [onUpload, onUploadError, edition]);

    // Check if this edition should be highlighted
    const shouldHighlight = highlightEditionId && editions.some(e => e.id.toString() === highlightEditionId);

    const deleteImage = useCallback((itemId: number | string, imageId: number) => {
        deleteEditionImage(itemId, imageId);
        onUpload();
    }, [onUpload]);

    if (!work || !edition) return null;

    return (
        <div className={`col-12 edition-list-item ${shouldHighlight ? 'highlighted-edition' : ''}`}>
            <div className="flex flex-column sm:flex-row gap-3 align-items-start">
                <div className="flex-1 min-w-0">
                    <EditionDetails edition={edition} card work={work}
                        onSubmitCallback={onSubmitCallback}
                        editionPrice={editionPrice} />
                </div>
                <div className="flex-shrink-0 flex justify-content-center sm:justify-content-end align-items-center">
                    {edition.images.length > 0 ?
                        <ImageView
                            itemId={edition.id}
                            alt={`${edition.title}, kansikuva`}
                            images={[...edition.images].sort((a, b) => a.id - b.id)}
                            idx={currIdx}
                            saveFunc={customSave}
                            deleteFunc={deleteImage}
                            onUpload={onUpload}
                            idxCb={setCurrIdx}
                            editionCount={editions.length} />
                        : isAdmin(user) &&
                        <FileUpload
                            id={"editionimage_" + edition.id}
                            mode="basic"
                            accept="image/*"
                            name="image"
                            uploadLabel="Lisää kuva"
                            auto
                            customUpload
                            uploadHandler={customSave}
                            onUpload={onUpload}
                        />
                    }
                </div>
            </div>
        </div>
    );
};

export function WorkPage({ id, editionId }: WorkPageProps) {
    const {
        workId,
        isLoading: isResolvingWorkId,
        error: resolveError,
        highlightEditionId,
        refetch: refetchWorkId,
    } = useEffectiveWorkId(id, editionId);

    
    const user = useMemo(() => { return getCurrenUser() }, []);
    // const [documentTitle, setDocumentTitle] = useDocumentTitle("");
    const [isEditVisible, setEditVisible] = useState(false);
    const [, setQueryEnabled] = useState(true);
    const [isShortsFormVisible, setIsShortsFormVisible] = useState(false);
    const [isOmnibusFormVisible, setOmnibusFormVisible] = useState(false);
    const [formData, setFormData] = useState<Work | null>(null);
    const [editWork, setEditWork] = useState(true);
    const [isEditionFormVisible, setEditionFormVisible] = useState(false);
    const toastRef = useRef<Toast>(null);
    const navigate = useNavigate();
    const showGlobalToast = useGlobalToast();
    const [detailLevel, setDetailLevel] = useState("condensed");
    const [isAwardsFormVisible, setAwardsFormVisible] = useState(false);
    const [isAntikvaariFormVisible, setAntikvaariFormVisible] = useState(false);
    const [priceSource, setPriceSource] = useState('Antikvaari');


    // console.log("WorkPage props:", { id, editionId, workId });
    const {
        data: workData,
        isLoading: isLoadingWorkData,
        error: workDataError,
        refetch: refetchWork,
    } = useQuery<Work>({
        queryKey: ['work', workId],
        queryFn: async () => {
            if (!workId) throw new Error('workId is required');
            const url = baseURL + workId;
            const response = await getApiContent(url, user);
            return response.data;
        },
        enabled: !!workId, // Add this to prevent the query from running when workId is undefined
    });

    const adaptationOwner = useMemo(() => (workId ? { kind: 'work' as const, id: workId } : null), [workId]);
    const adaptations = useOwnerAdaptations(adaptationOwner);
    const [addAdaptation, setAddAdaptation] = useState(false);
    const [editAdaptations, setEditAdaptations] = useState(false);
    const { data: editionPrices } = useQuery<Record<number, EditionPrice>>({
        queryKey: ['work', workId, 'edition-prices', user?.id],
        queryFn: async () => {
            const resp = await getApiContent(`user/${user!.id}/work/${workId}/edition-prices`, user);
            return resp.data as Record<number, EditionPrice>;
        },
        enabled: !!workId && !!user,
    });

    const dialItems = [
        {
            label: 'Uusi teos',
            icon: 'fa-solid fa-circle-plus',
            command: () => {
                setEditWork(false);
                setFormData(null);
                setEditVisible(true);
            }
        },
        {
            label: 'Lisää sovitus',
            icon: 'fa-solid fa-film',
            command: () => setAddAdaptation(true)
        },
        // only with adaptations to edit: Lisää sovitus covers the first one
        ...(adaptations.length > 0 ? [{
            label: 'Muokkaa sovituksia',
            icon: 'fa-solid fa-clapperboard',
            command: () => setEditAdaptations(true)
        }] : []),
        {
            label: 'Muokkaa',
            icon: 'fa-solid fa-pen-to-square',
            command: () => {
                if (workData) {
                    setEditWork(true);
                    setFormData(workData);
                    setEditVisible(true);
                }
            }
        },
        {
            label: "Poista",
            icon: 'fa-solid fa-trash',
            disabled: !(workData !== undefined && workData !== null &&
                workData.editions !== null),
            command: () => {
                confirmDialog({
                    message: 'Haluatko varmasti poistaa teoksen?',
                    header: 'Varmistus',
                    icon: 'pi pi-exclamation-triangle',
                    acceptClassName: 'p-button-danger',
                    accept: () => {
                        if (workData) {
                            mutate(workData.id);
                        }
                    },
                    reject: () => {
                        toastRef.current?.show({
                            severity: 'info',
                            summary: 'Teosta ei poistettu'
                        })
                    }
                })
            }
        },
        {
            label: 'Palkinnot',
            icon: 'fa-solid fa-trophy',
            command: () => {
                setAwardsFormVisible(true);

            }
        },
        {
            label: 'Uusi painos',
            icon: 'fa-solid fa-file-circle-plus',
            command: () => {
                setEditionFormVisible(true);
            }
        },
        {
            label: 'Muokkaa novelleja',
            icon: 'fa-solid fa-list-ul',
            command: () => {
                setIsShortsFormVisible(true);

            }
        },
        {
            label: 'Muokkaa kokoomateosta',
            icon: 'pi pi-server',
            command: () => {
                setOmnibusFormVisible(true);
            }
        },
        {
            label: 'Hinnat',
            icon: 'fa-solid fa-magnifying-glass-dollar',
            command: () => {
                setAntikvaariFormVisible(true);
            }
        }
    ]

    const detailOptions = [
        { icon: 'pi pi-minus', value: 'brief', label: 'Lyhyt' },
        { icon: 'pi pi-bars', value: 'condensed', label: 'Tiivistetty' },
        { icon: 'pi pi-align-justify', value: 'all', label: 'Kaikki' },
    ];

    type detailOptionType = {
        icon: string,
        value: string,
        label: string,
    }

    const deleteWork = (id: number) => {
        setQueryEnabled(false);
        console.log("deleting")
        const retval = deleteApiContent('works/' + id);
        setQueryEnabled(true);
        return retval;
    }

    const { mutate } = useMutation({
        mutationFn: (values: number) => deleteWork(values),
        onSuccess: (data: HttpStatusResponse) => {
            const msg = data.response;
            if (data.status === 200) {
                // Global toast: navigating away unmounts this page's own Toast
                showGlobalToast({ severity: 'success', summary: 'Teos poistettu' });
                navigate(-1);
            } else {
                toastRef.current?.show({ severity: 'error', summary: 'Teoksen poisto ei onnistunut', detail: msg })
            }
        },
        onError: (error: any) => {
            const errMsg = JSON.parse(error.response).data["msg"];
            console.log(errMsg);
            toastRef.current?.show({ severity: 'error', summary: 'Teoksen poistaminen ei onnistunut', detail: errMsg })
        }
    })

    const queryClient = useQueryClient();

    useEffect(() => {
        if (workData !== undefined && workData !== null) {
            document.title = workData.title;
        }
    }, [workData]);

    const onUpload = useCallback(() => {
        toastRef.current?.show({ severity: 'info', summary: 'Success', detail: 'Kuva tallennettu' });
        queryClient.invalidateQueries({ queryKey: ["work", workId] });
    }, [queryClient, workId]);

    const onUploadError = useCallback((message: string) => {
        toastRef.current?.show({ severity: 'error', summary: 'Kuvan tallentaminen epäonnistui', detail: message, life: 6000 });
    }, []);

    const itemTemplate = (editions: Edition[]) => {
        if (!editions) {
            return null;
        }
        const combined = combineEditions(editions, user);
        return <EditionListItem
            editions={editions}
            work={workData}
            onSubmitCallback={editionFormCallback}
            onUpload={onUpload}
            onUploadError={onUploadError}
            highlightEditionId={highlightEditionId}
            editionPrice={combined ? editionPrices?.[combined.id] : undefined}
        />;
    }

    const onDialogShow = () => {
        setEditVisible(true);
        setQueryEnabled(false)
    }

    const onDialogHide = () => {
        queryClient.invalidateQueries({ queryKey: ["work", workId] });
        setQueryEnabled(true);
        setEditVisible(false);
    }

    const workFormCallback = (status: boolean, message: string) => {
        onDialogHide();
        if (status) {
            toastRef.current?.show({ severity: 'success', summary: 'Tallentaminen onnistui', detail: 'Tietojen päivitys onnistui', life: 4000 });
        } else {
            toastRef.current?.show({ severity: 'error', summary: 'Tietojen tallentaminen epäonnistui', detail: message, life: 6000 });
        }
    }
    const onEditionDialogShow = () => {
        setEditionFormVisible(true);
        setQueryEnabled(false)
    }

    const onEditionDialogHide = () => {
        queryClient.invalidateQueries({ queryKey: ["work", workId] });
        setQueryEnabled(true);
        setEditionFormVisible(false);
    }

    const editionFormCallback = (status: boolean, message: string) => {
        onEditionDialogHide();
        if (status) {
            toastRef.current?.show({ severity: 'success', summary: 'Tallentaminen onnistui', detail: 'Tietojen päivitys onnistui', life: 4000 });
        } else {
            toastRef.current?.show({ severity: 'error', summary: 'Tietojen tallentaminen epäonnistui', detail: message, life: 6000 });
        }
    }

    const onShortsFormShow = () => {
        setIsShortsFormVisible(true);
    }

    const onShortsFormHide = () => {
        setIsShortsFormVisible(false);
        queryClient.invalidateQueries({ queryKey: ["work", workId] });
    }

    const onOmnibusFormShow = () => {
        setOmnibusFormVisible(true);
    }

    const onOmnibusFormHide = () => {
        setOmnibusFormVisible(false);
        queryClient.invalidateQueries({ queryKey: ["work", workId] });
    }

    const onAwardsFormShow = () => {
        setAwardsFormVisible(true);
    }
    const onAwardsFormHide = () => {
        setAwardsFormVisible(false);
        queryClient.invalidateQueries({ queryKey: ["work", workId] });
    }

    const detailTemplate = (option: detailOptionType) => (
        <span className="flex align-items-center gap-2">
            <i className={option.icon} />
            <span className="text-sm">{option.label}</span>
        </span>
    )

    if (isResolvingWorkId || isLoadingWorkData) {
        return (<div>Ladataan teosta...</div>);
    }

    if (resolveError) {
        return <LoadError error={resolveError} notFoundTitle="Painosta ei löytynyt" onRetry={() => refetchWorkId()} />;
    }
    if (workDataError) {
        return <LoadError error={workDataError} notFoundTitle="Teosta ei löytynyt" onRetry={() => refetchWork()} />;
    }

    if (!workData) return null;

    const anthology = isAnthology(workData);

    const changeDetailLevel = (level: string) => {
        setDetailLevel(level);
    }

    const sortEditions = (a: Edition[], b: Edition[]): number => {
        const first = a[0];
        const second = b[0];
        if (first.pubyear !== second.pubyear) return (Number(first.pubyear) < Number(second.pubyear) ? -1 : 1);
        if (first.version !== second.version) return (first.version < second.version ? -1 : 1);
        return (Number(first.editionnum) < Number(second.editionnum) ? -1 : 1);
    }

    const anthologyAuthor = () => {
        const contribs = workData.contributions.filter(contrib => contrib.role.id === 1);
        if (contribs.length === 0) return undefined;
        return contribs[0].person
    }

    return (
        <main className="work-page">
            <Toast ref={toastRef} />
            <ConfirmDialog />
            {adaptationOwner && (
                <AddAdaptationDialog owner={adaptationOwner} visible={addAdaptation} onHide={() => setAddAdaptation(false)}
                    onAdded={() => queryClient.invalidateQueries({ queryKey: ['work', workId] })} />
            )}
            {adaptationOwner && (
                <EditAdaptationsDialog owner={adaptationOwner} visible={editAdaptations} onHide={() => setEditAdaptations(false)}
                    onChanged={() => queryClient.invalidateQueries({ queryKey: ['work', workId] })} />
            )}
            {/* Add SpeedDial */}
            {isAdmin(user) && (
                <>
                    <Tooltip position="left" target=".fixed-dial .p-speeddial-action" />
                    <SpeedDial
                        model={dialItems}
                        direction="up"
                        className="fixed-dial"
                        showIcon="pi pi-plus"
                        hideIcon="pi pi-times"
                        buttonClassName="p-button-primary"
                    />
                </>
            )}

            {isLoadingWorkData ? (
                <div className="flex justify-content-center">
                    <ProgressSpinner />
                </div>
            ) : (
                workData && (
                    <div className="grid">
                        {/* Header Section */}
                        <div className="col-12">
                            <Card className="shadow-3">
                                <div className="grid pl-2 pr-2 pt-0">
                                    <div className="col-12 lg:col-9">
                                        <div className="flex-column">
                                            <div>
                                                <WorkDetails work={workData} />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Genres and tags on right side */}
                                    <div className="col-12 lg:col-3 pt-2">
                                        <div className="flex flex-column gap-4">
                                            <div className="flex flex-column gap-2 pt-3 border-bottom-1">
                                                <span className="font-bold">{workData.work_type.name}</span>
                                            </div>
                                            <div className="flex flex-column gap-2">
                                                <h3 className="text-sm uppercase text-600 m-0">Genret</h3>
                                                <GenreGroup
                                                    genres={workData.genres}
                                                    showOneCount
                                                    className="flex-wrap"
                                                />
                                            </div>

                                            {/* An import that brought no tags still shows its date to admins. */}
                                            {(shownTags(workData).length > 0
                                                || (isAdmin(user) && workData.kirjasampo_imported)) && (
                                                <div className="flex flex-column gap-2">
                                                    <h3 className="text-sm uppercase text-600 m-0">Asiasanat</h3>
                                                    {shownTags(workData).length > 0 && (
                                                        <TagGroup
                                                            tags={shownTags(workData)}
                                                            overflow={5}
                                                            showOneCount
                                                        />
                                                    )}
                                                    {isAdmin(user) && <KirjasampoImportedNote imported={workData.kirjasampo_imported} />}
                                                </div>
                                            )}
                                            <KirjasampoTagImport
                                                work={workData}
                                                user={user}
                                                onImported={() => queryClient.invalidateQueries({ queryKey: ["work", workId] })}
                                                onLinkAdded={() => queryClient.invalidateQueries({ queryKey: ["work", workId] })}
                                            />
                                            <SimilarWorks workId={workData.id} user={user} />
                                            {user && (
                                                <WorkReadControl workId={workData.id} />
                                            )}
                                            {appearsIn(workData.contributions) && (
                                                <div className="flex flex-column gap-2">
                                                    <h3 className="text-sm uppercase text-600 m-0">Henkilöt</h3>
                                                    {appearsIn(workData.contributions)?.map(contrib => (
                                                        <Link key={contrib.person.id} to={`/people/${contrib.person.id}`}>{contrib.person.alt_name}</Link>
                                                    )
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                {/* Links section */}
                                {/* the TMDb, Wikidata and IMDb links the Sovitukset tab shows aren't repeated here */}
                                {withoutAdaptationLinks(workData.links ?? [], adaptations).length > 0 && (
                                    <div className="mt-4 pt-3 border-top-1 surface-border">
                                        <div className="flex flex-wrap gap-3">
                                            {withoutAdaptationLinks(workData.links ?? [], adaptations).map((link, index) => (
                                                <a
                                                    key={index}
                                                    href={link.link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="no-underline text-primary hover:text-primary-700 flex align-items-center gap-2"
                                                >
                                                    <span>{link.description}</span>
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </Card>
                        </div>

                        {/* Main Content */}
                        <div className="col-12">
                            <TabView className="shadow-2" scrollable={true}>
                                <TabPanel header="Painokset" leftIcon="pi pi-book">
                                    <div className="card">
                                        <div className="flex justify-content-end mb-3">
                                            <SelectButton
                                                value={detailLevel}
                                                options={detailOptions}
                                                onChange={(e) => changeDetailLevel(e.value)}
                                                itemTemplate={detailTemplate}
                                            />
                                        </div>
                                        <DataView
                                            value={groupSimilarEditions(workData.editions, detailLevel).sort(sortEditions)}
                                            itemTemplate={itemTemplate}
                                        />
                                    </div>
                                </TabPanel>

                                {/* Add new Awards tab */}
                                {workData.awards && workData.awards.length > 0 && (
                                    <TabPanel header="Palkinnot" leftIcon="pi pi-trophy">
                                        <div className="card">
                                            <AwardList awards={workData.awards} />
                                        </div>
                                    </TabPanel>
                                )}

                                {adaptations.length > 0 && (
                                    <TabPanel header="Sovitukset" leftIcon="pi pi-video">
                                        <div className="card">
                                            <OwnerAdaptations lines={adaptations} variant="old" />
                                        </div>
                                    </TabPanel>
                                )}

                                {workData.stories && workData.stories.length > 0 && (
                                    <TabPanel header="Novellit ja artikkelit" leftIcon="pi pi-list">
                                        <ShortsList
                                            shorts={workData.stories}
                                            person={anthologyAuthor()}
                                            anthology={anthology}
                                            workEditions={workData.editions}
                                        />
                                    </TabPanel>
                                )}

                                <TabPanel header="Muutoshistoria" leftIcon="pi pi-history">
                                    <EntityChanges entityId={workData.id} entity="work" />
                                </TabPanel>
                            </TabView>
                        </div>

                        {/* Dialogs */}
                        <FormDialog maximizable blockScroll
                            className="w-full xl:w-6"
                            header={!formData || !editWork ? <FormTitle action="Uusi teos" /> : <FormTitle action="Muokkaa teosta" name={formData.title} />} visible={isEditVisible}
                            onShow={() => onDialogShow()}
                            onHide={() => onDialogHide()}
                        >
                            <WorkForm workId={!formData || !editWork ? null : (workId ?? null)} onSubmitCallback={workFormCallback} />
                        </FormDialog>
                        <FormDialog maximizable blockScroll
                            className="w-full xl:w-6"
                            header={<FormTitle action="Uusi painos" name={workData?.title} />} visible={isEditionFormVisible}
                            onShow={() => onEditionDialogShow()}
                            onHide={() => onEditionDialogHide()}
                        >
                            <EditionForm editionid={null} work={workData} onSubmitCallback={editionFormCallback} />
                        </FormDialog>
                        <FormDialog maximizable blockScroll
                            className="w-full xl:w-6"
                            header={<FormTitle action="Novellit" name={workData?.title} />} visible={isShortsFormVisible}
                            onShow={() => onShortsFormShow()}
                            onHide={() => onShortsFormHide()}
                            closeOnEscape
                        >
                            <WorkShortsPicker id={workId ?? ""} onClose={() => onShortsFormHide()} />
                        </FormDialog>
                        <FormDialog maximizable blockScroll
                            className="w-full xl:w-6"
                            header={<FormTitle action="Kokoomateos" name={workData?.title} />} visible={isOmnibusFormVisible}
                            onShow={() => onOmnibusFormShow()}
                            onHide={() => onOmnibusFormHide()}
                            closeOnEscape
                        >
                            <WorkOmnibusPicker id={workId ?? ""} onClose={() => onOmnibusFormHide()} />
                        </FormDialog>
                        <FormDialog maximizable blockScroll
                            className="w-full xl:w-6"
                            header={<FormTitle action="Palkinnot" name={workData?.title} />} visible={isAwardsFormVisible}
                            onShow={() => onAwardsFormShow()}
                            onHide={() => onAwardsFormHide()}
                            closeOnEscape
                        >
                            <AwardedForm
                                workId={workData.id.toString()}
                                onClose={() => onAwardsFormHide()}
                            />
                        </FormDialog>
                        <Dialog blockScroll
                            className="w-full xl:w-5"
                            header={`${priceSource}-hinnat`}
                            visible={isAntikvaariFormVisible}
                            onHide={() => setAntikvaariFormVisible(false)}
                            closeOnEscape
                        >
                            <AntikvaariProductPicker
                                work={workData}
                                onClose={() => setAntikvaariFormVisible(false)}
                                onSourceChange={setPriceSource}
                            />
                        </Dialog>
                    </div>
                )
            )}
        </main>
    );
}