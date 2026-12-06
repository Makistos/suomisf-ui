import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";

import { ProgressSpinner } from "primereact/progressspinner";
import { Tooltip } from "primereact/tooltip";
import { SpeedDial } from "primereact/speeddial";
import { Toast } from "primereact/toast";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { FormDialog } from "@components/forms/form-dialog";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getCurrenUser } from "../../../services/auth-service";
import { deleteApiContent, getApiContent } from "../../../services/user-service";
import { WorkList } from "../../work";
import { Bookseries } from "../types";
import { selectId } from "../../../utils";
import { User, isAdmin } from "../../user";
import { useDocumentTitle } from '../../../components/document-title';
import { BookseriesForm } from "../components/bookseries-form";
import { Card } from "primereact/card";
import { TabPanel, TabView } from "primereact/tabview";
import { GenreGroup } from "../../genre";
import { TagGroup } from "../../tag/components/sftag-group";
import { Genre } from "../../genre/types";
import { LoadError } from "@components/load-error";
import { safeHtml } from "@utils/safe-html";
import { OwnerAdaptations, useOwnerAdaptations } from "../../adaptations/work-adaptations";
import { AddAdaptationDialog } from "../../adaptations/add-adaptation-dialog";
import { EditAdaptationsDialog } from "../../adaptations/edit-adaptations-dialog";
import { withoutAdaptationLinks } from "../../adaptations/utils/adaptation-links";

const baseURL = 'bookseries/';

interface BookseriesPageProps {
    id: string | null;
}


export const BookseriesPage = ({ id }: BookseriesPageProps) => {
    const params = useParams();
    const user = getCurrenUser();
    const [, setDocumentTitle] = useDocumentTitle("");
    // null = "Uusi kirjasarja": the form creates instead of editing this one.
    const [formData, setFormData] = useState<Bookseries | null>(null);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [queryEnabled, setQueryEnabled] = useState(true)
    const [formHeader, setFormHeader] = useState("")

    const toast = useRef<Toast>(null);
    const navigate = useNavigate();

    let thisId = "";
    try {
        thisId = selectId(params, id);
    } catch (e) {
        console.log(`${e} bookseries.`);
    }

    const fetchBookseries = async (id: string, user: User | null): Promise<Bookseries> => {
        const url = baseURL + id;
        const data = await getApiContent(url, user).then(response =>
            response.data
        )
        return data;
    }

    const { isLoading, data, error: loadError, refetch: reloadMain } = useQuery({
        queryKey: ["bookseries", thisId],
        queryFn: () => fetchBookseries(thisId, user),
        enabled: queryEnabled
    });

    const adaptationOwner = thisId ? { kind: 'bookseries' as const, id: thisId } : null;
    const adaptations = useOwnerAdaptations(adaptationOwner);
    const [addAdaptation, setAddAdaptation] = useState(false);
    const [editAdaptations, setEditAdaptations] = useState(false);
    const links = withoutAdaptationLinks(data?.links ?? [], adaptations);

    useEffect(() => {
        if (data !== undefined && data !== null)
            setDocumentTitle(data.name);
    }, [data, setDocumentTitle])

    const dialItems = [
        {
            label: 'Uusi kirjasarja',
            icon: 'fa-solid fa-circle-plus',
            command: () => {

                setFormData(null)
                setFormHeader("Uusi kirjasarja")
                setIsFormVisible(true)
            }
        },
        {
            label: 'Muokkaa',
            icon: 'fa-solid fa-pen-to-square',
            command: () => {
                if (data) {
                    setFormData(data);
                    setFormHeader("Muokkaa kirjasarjaa");
                    setIsFormVisible(true);
                }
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
            label: 'Poista',
            icon: 'pi pi-trash',
            // The backend refuses a series that still has works.
            disabled: !data || (data.works?.length ?? 0) > 0,
            command: () => {
                confirmDialog({
                    message: 'Haluatko varmasti poistaa kirjasarjan?',
                    header: 'Varmistus',
                    icon: 'pi pi-exclamation-triangle',
                    acceptClassName: 'p-button-danger',
                    accept: async () => {
                        if (!data) return;
                        const result = await deleteApiContent('bookseries/' + data.id);
                        if (result.status === 200) {
                            queryClient.invalidateQueries({ queryKey: ['bookseries'] });
                            navigate(-1);
                        } else {
                            toast.current?.show({
                                severity: 'error', summary: 'Kirjasarjan poisto ei onnistunut',
                                detail: result.response, life: 6000
                            });
                        }
                    },
                })
            }
        }
    ]

    const queryClient = useQueryClient()

    const getGenres = (): Genre[] => {
        if (!data || !data.works) return [];
        return data.works.flatMap(work => work.genres || []);
    }

    const onDialogHide = () => {
        toast.current?.show({
            severity: 'success', summary: 'Tallentaminen onnistui',
            detail: 'Tietojen päivitys onnistui', life: 4000
        });
        setQueryEnabled(true);
        setIsFormVisible(false);
        queryClient.invalidateQueries({ queryKey: ['bookseries'] });
    }

    if (loadError) {
        return <LoadError error={loadError} notFoundTitle="Kirjasarjaa ei löytynyt" onRetry={() => reloadMain()} />;
    }

    return (
        <main className="bookseries-page">
            <Toast ref={toast} />
            <ConfirmDialog />

            {isAdmin(user) && adaptationOwner && (
                <>
                    <AddAdaptationDialog owner={adaptationOwner} visible={addAdaptation} onHide={() => setAddAdaptation(false)}
                        onAdded={() => queryClient.invalidateQueries({ queryKey: ['bookseries', thisId] })} />
                    <EditAdaptationsDialog owner={adaptationOwner} visible={editAdaptations} onHide={() => setEditAdaptations(false)}
                        onChanged={() => queryClient.invalidateQueries({ queryKey: ['bookseries', thisId] })} />
                </>
            )}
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
                                <div className="grid pl-2 pr-2 pt-0">
                                    <div className="col-12 lg:col-9">
                                        <div className="flex-column">
                                            <h1 className="text-4xl font-bold m-0">{data.name}</h1>
                                            {data.orig_name && data.orig_name !== ''} <h2>{data.orig_name}</h2>
                                            {data.important && (
                                                <div className="flex align-items-center gap-2 mt-3">
                                                    <i className="pi pi-star-fill text-yellow-500" />
                                                    <span>Merkittävä sarja</span>
                                                </div>
                                            )}

                                            {/* Description */}
                                            {data.description && (
                                                <div className="mt-3">
                                                    <div
                                                        className="text-base line-height-3 html-content"
                                                        dangerouslySetInnerHTML={safeHtml(data.description)}
                                                    />
                                                </div>
                                            )}

                                            {/* Series relationships */}
                                            <div className="grid mt-4">
                                                {data.partof && (
                                                    <div className="col-12 sm:col-6">
                                                        <div className="flex flex-column gap-2">
                                                            <h3 className="text-sm uppercase text-600 m-0">Kuuluu sarjaan</h3>
                                                            <Link
                                                                to={`/bookseries/${data.partof.id}`}
                                                                className="text-xl no-underline text-primary hover:text-primary-700"
                                                            >
                                                                {data.partof.name}
                                                            </Link>
                                                        </div>
                                                    </div>
                                                )}
                                                {data.subseries && data.subseries.length > 0 && (
                                                    <div className="col-12 sm:col-6">
                                                        <div className="flex flex-column gap-2">
                                                            <h3 className="text-sm uppercase text-600 m-0">Alasarjat</h3>
                                                            <div className="flex flex-column gap-1">
                                                                {data.subseries.map((subserie, index) => (
                                                                    <Link
                                                                        key={index}
                                                                        to={`/bookseries/${subserie.id}`}
                                                                        className="text-xl no-underline text-primary hover:text-primary-700"
                                                                    >
                                                                        {subserie.name}
                                                                    </Link>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Genres on right side */}
                                    <div className="col-12 lg:col-3">
                                        <div className="flex flex-column gap-4">
                                            <h3 className="text-sm uppercase text-600 m-0">Genret</h3>
                                            <GenreGroup
                                                genres={getGenres()}
                                                showOneCount
                                                className="flex-wrap"
                                            />
                                            {(data.tags?.length ?? 0) > 0 && (
                                                <div className="flex flex-column gap-2">
                                                    <h3 className="text-sm uppercase text-600 m-0">Asiasanat</h3>
                                                    <TagGroup tags={data.tags!} overflow={5} showOneCount />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Links section */}
                                {links.length > 0 && (
                                    <div className="mt-4 pt-3 border-top-1 surface-border">
                                        <div className="flex flex-wrap gap-3">
                                            {links.map((link, index) => (
                                                <a
                                                    key={index}
                                                    href={link.link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="no-underline text-primary hover:text-primary-700 flex align-items-center gap-2"
                                                >
                                                    <i className="pi pi-external-link text-sm" />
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
                            <TabView className="shadow-2">
                                <TabPanel header="Kirjat" leftIcon="pi pi-book">
                                    <div className="card">
                                        <WorkList works={data.works} />
                                    </div>
                                </TabPanel>
                                {adaptations.length > 0 && (
                                    <TabPanel header="Sovitukset" leftIcon="pi pi-video">
                                        <div className="card">
                                            <OwnerAdaptations lines={adaptations} variant="old" />
                                        </div>
                                    </TabPanel>
                                )}
                            </TabView>
                        </div>

                        {/* Dialogs */}
                        <FormDialog
                            visible={isFormVisible}
                            onHide={onDialogHide}
                            header={formHeader}
                            maximizable
                            blockScroll
                            className="w-full xl:w-6"
                        >
                            <BookseriesForm data={formData} onSubmitCallback={onDialogHide} />
                        </FormDialog>
                    </div>
                )
            )}
        </main >
    );
};
