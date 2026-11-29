import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getCurrenUser } from "../../../services/auth-service";
import { deleteApiContent, HttpStatusResponse } from "../../../services/user-service";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDocumentTitle } from '../../../components/document-title';
import { Toast } from 'primereact/toast';
import { useGlobalToast } from "@components/global-toast";
import { IssueForm } from '@features/issue/components/issue-form';
import { FormDialog } from "@components/forms/form-dialog";
import { FormTitle } from "@components/forms/form-field";
import { isAdmin } from '@features/user';
import { Tooltip } from 'primereact/tooltip';
import { SpeedDial } from 'primereact/speeddial';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getMagazine } from '@api/magazine/get-magazine';
import { MagazineForm } from '../components/magazine-form';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { TabPanel, TabView } from 'primereact/tabview';
import { Card } from 'primereact/card';
import { Image } from 'primereact/image';
import { LoadError } from "@components/load-error";
import { coverUrl, thumbUrl } from "../../../utils/cover-url";
import { safeHtml } from "@utils/safe-html";



export const MagazinePage = () => {

    /*var issueSort = function (a: IIssue, b: IIssue): number {
        // Prioritize count, this is a running number
        // that doesn't care about years etc.
        if (a.count != null && b.count != null) {
            return a.count - b.count;
        }
        if (a.year != b.year) {
            return a.year - b.year;
        }
        // No count, same year, so down to last chance saloon
        if (a.number != b.number) {
            return a.number - b.number;
        } else {
            if (a.number_extra > b.number_extra) {
                return 1;
            }
            if (b.number_extra > a.number_extra) {
                return -1;
            }
        }
        return 0;
    }*/

    let params = useParams();
    const magazineId = params.magazineId;
    const user = useMemo(() => { return getCurrenUser() }, []);
    const [, setDocumentTitle] = useDocumentTitle("");
    const [queryEnabled, setQueryEnabled] = useState(true);
    const [isMagazineFormVisible, setMagazineFormVisible] = React.useState(false);
    const [isIssueFormVisible, setIssueFormVisible] = React.useState(false);
    const toastRef = useRef<Toast>(null);
    const queryClient = useQueryClient();
    const [targetId, setTargetId] = useState(magazineId !== undefined ? magazineId : null);
    const navigate = useNavigate();
    const showGlobalToast = useGlobalToast();

    const { data, error: loadError, refetch: reloadMain } = useQuery({
        queryKey: ['magazine', magazineId],
        queryFn: () => getMagazine(magazineId !== undefined ? magazineId : null, user),
        enabled: queryEnabled
    })

    useEffect(() => {
        if (data !== undefined && data !== null)
            setDocumentTitle(data.name);
    }, [data, setDocumentTitle])

    const deleteMagazine = (id: number) => {
        setQueryEnabled(false);
        const retval = deleteApiContent('magazines/' + id);
        setQueryEnabled(true);
        return retval;
    }

    const { mutate } = useMutation({
        mutationFn: (values: number) => deleteMagazine(values),
        onSuccess: (data: HttpStatusResponse) => {
            queryClient.invalidateQueries({ queryKey: ['magazine', magazineId] });
            if (data.status === 200) {
                // Global toast: navigating away unmounts this page's own Toast
                showGlobalToast({ severity: 'success', summary: 'Lehti poistettu' });
                navigate(-1);
            } else {
                toastRef.current?.show({ severity: 'error', summary: 'Lehden poisto ei onnistunut' })
            }
        },
        onError: () => {
            toastRef.current?.show({
                severity: 'error',
                summary: 'Lehden poisto ei onnistunut'
            });
        }
    })

    const dialItems = [
        {
            label: 'Uusi lehti',
            icon: 'fa-solid fa-circle-plus',
            command: () => { setTargetId(null); setMagazineFormVisible(true) }
        },
        {
            label: 'Uusi numero',
            icon: 'fa-solid fa-file-circle-plus',
            command: () => { setIssueFormVisible(true) }
        },
        {
            label: 'Muokkaa',
            icon: 'fa-solid fa-pen-to-square',
            command: () => { setTargetId(data && data.id ? data.id.toString() : null); setMagazineFormVisible(true) }
        },
        {
            label: 'Poista',
            icon: 'fa-solid fa-trash',
            command: () => {
                confirmDialog({
                    message: 'Haluatko varmasti poistaa lehden?',
                    header: 'Varmistus',
                    icon: 'pi pi-exclamation-triangle',
                    acceptClassName: 'p-button-danger',
                    accept: () => {
                        if (data) {
                            mutate(data.id);
                        }
                    },
                    reject: () => {
                        toastRef.current?.show({
                            severity: 'info',
                            summary: 'Lehteä ei poistettu'
                        });
                    }
                })
            }
        }
    ]

    const onMagazineFormHide = () => {
        setMagazineFormVisible(false);
        queryClient.invalidateQueries({ queryKey: ['magazine', magazineId] });
    }
    const onMagazineFormShow = () => {

    }
    const onIssueFormHide = () => {
        setIssueFormVisible(false);
        queryClient.invalidateQueries({ queryKey: ['magazine', magazineId] });
    }

    if (loadError) {
        return <LoadError error={loadError} notFoundTitle="Lehteä ei löytynyt" onRetry={() => reloadMain()} />;
    }
    if (!data) return null;

    console.log("Magazine data", data);
    return (
        <main className="magazine-page">
            <Toast ref={toastRef} />
            <ConfirmDialog />
            <div>
                {isAdmin(user) &&
                    <div>
                        <Tooltip position="left" target=".fixed-dial .p-speeddial-action">

                        </Tooltip>
                        <SpeedDial
                            model={dialItems}
                            direction='up'
                            className="fixed-dial"
                            showIcon="pi pi-plus"
                            hideIcon="pi pi-times"
                            buttonClassName='p-button-primary'
                        />
                    </div>
                }
                <div className="grid">
                    <div className="col-12">
                        <Card className="shadow-3">
                            <div className="grid pl-2 pr-2 pt-0">
                                {data.publisher && (
                                    <div className="grid col-12 mb-0">
                                        <p className='byline mb-0 font-semibold'>{data.publisher.name}</p>
                                    </div>
                                )}
                                <div className="grid col-12">
                                    <h1 className="mt-1 mb-0">{data.name}</h1>
                                </div>
                                <div className='col-12 p-0'>{data.type.name}</div>
                                <div className='col-12 p-0'>
                                    {data.issn && (
                                        <>ISSN {data.issn}.</>)
                                    }
                                </div>
                                <div className='col-12 p-0'>{data.issues?.length} numeroa.</div>
                                <div className='col-12 p-0'>
                                    {data.description &&
                                        <div className="html-content" dangerouslySetInnerHTML={safeHtml(data.description)}></div>
                                    }
                                </div>
                            </div>
                            {data.link && (
                                <div className="mt-4 pt-3 border-top-1 surface-border">
                                    <div className="flex flex-wrap gap-3">
                                        <Link target="_blank" to={data.link}
                                            className="no-underline text-primary hover:text-primary-700 flex align-items-center gap-2"
                                        >{data.name}</Link>
                                    </div>
                                </div>
                            )}
                        </Card>
                    </div>
                    {data.issues && data.issues.length > 0 && (
                        <div className="col-12">
                            <TabView className="shadow-2">
                                <TabPanel header="Lehdet" leftIcon="pi pi-book">
                                    <div className="card">
                                        {Object.entries(
                                            [...data.issues]
                                                .sort((a, b) => {
                                                    if (a.year !== b.year) {
                                                        return a.year - b.year;
                                                    }
                                                    if (a.number !== b.number) {
                                                        return a.number - b.number;
                                                    }
                                                    return 0;
                                                })
                                                .reduce((acc, issue) => {
                                                    const year = issue.year.toString();
                                                    if (!acc[year]) acc[year] = [];
                                                    acc[year].push(issue);
                                                    return acc;
                                                }, {} as Record<string, typeof data.issues>)
                                        ).map(([year, issues]) => (
                                            <div key={year}>
                                                <div>
                                                    <b className="mr-2">{year} </b>
                                                    {issues.map((issue) => (
                                                        <span key={issue.id} style={{ marginRight: '1rem' }}>
                                                            <Link to={`/issues/${issue.id}`}>{issue.cover_number}
                                                                {issue.title && <span>: {issue.title}</span>}</Link>
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </TabPanel>
                                <TabPanel header="Kannet" leftIcon="pi pi-image">
                                    <div className="card">
                                        <div className="grid">
                                            {[...data.issues].sort((a, b) => {
                                                if (a.year !== b.year) {
                                                    return a.year - b.year;
                                                }
                                                if (a.number !== b.number) {
                                                    return a.number - b.number;
                                                }
                                                return 0;
                                            }
                                            )
                                                .map((issue) => (
                                                    <div className="p-1" key={issue.id}>
                                                        {issue.images?.[0] && (
                                                            <Image preview height="200px"
                                                                src={thumbUrl(issue.images[0])}
                                                                zoomSrc={coverUrl(issue.images[0])} alt={issue.cover_number}
                                                                loading="lazy" />
                                                        )}
                                                    </div>
                                                ))
                                            }
                                        </div>
                                    </div>
                                </TabPanel>
                            </TabView>
                        </div>
                    )}
                    <FormDialog maximizable blockScroll
                        className="w-full xl:w-6"
                        header={targetId === null ? <FormTitle action="Uusi lehti" /> : <FormTitle action="Muokkaa lehteä" name={data?.name} />}
                        visible={isMagazineFormVisible}
                        onHide={() => onMagazineFormHide()}
                        onShow={() => onMagazineFormShow()}>
                        <MagazineForm
                            id={targetId}
                            onSubmitCallback={onMagazineFormHide}
                        />
                    </FormDialog>
                    <FormDialog maximizable blockScroll
                        className="w-full xl:w-6"
                        header={<FormTitle action="Uusi numero" name={data?.name} />}
                        visible={isIssueFormVisible}
                        onHide={() => setIssueFormVisible(false)}
                        onShow={() => setIssueFormVisible(true)}>
                        <IssueForm
                            issueid={null}
                            magazineid={data.id}
                            onSubmitCallback={onIssueFormHide}
                        />
                    </FormDialog>

                </div>
            </div>
        </main >
    )
}
