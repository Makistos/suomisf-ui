import React, { useMemo, useRef, useState } from 'react';
import { Link, useParams } from "react-router-dom";

import { getCurrenUser } from '../../../services/auth-service';
import { ShortSummary } from '../../short';
import { Issue } from '../types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getIssue } from '@api/issue/get-issue';
import { ProgressSpinner } from 'primereact/progressspinner';
import { isAdmin } from '@features/user';
import { Button } from 'primereact/button';
import { ConfirmPopup, confirmPopup } from 'primereact/confirmpopup';
import { IssueForm } from '../components/issue-form';
import { Dialog } from 'primereact/dialog';
import { FormDialog } from "@components/forms/form-dialog";
import { FormTitle } from "@components/forms/form-field";
import { Toast } from 'primereact/toast';
import { deleteIssue } from '@api/issue/delete-issue';
import { ImageView } from '@utils/image-view';
import { deleteIssueImage } from '@api/issue/delete-issue-image';
import { uploadIssueImage } from '@api/issue/upload-issue-image';
import axios from 'axios';
import { FileUpload, FileUploadHandlerEvent } from 'primereact/fileupload';
import { prepareCoverUpload } from '@utils/prepare-cover-upload';
import { IssueShortsPicker } from '@features/short/components/shorts-picker';
import _ from 'lodash';
import { Card } from 'primereact/card';
import { TabPanel, TabView } from 'primereact/tabview';
import { selectId } from '@utils/select-id';
import { Tooltip } from 'primereact/tooltip';
import { SpeedDial } from 'primereact/speeddial';
import { ContributionType } from '../../../types/contribution';
import { LoadError } from "@components/load-error";
import { safeHtml } from "@utils/safe-html";


export type IssueProps = {
    id: string | null
};

type IssueInfoProps = {
    issue: Issue
}

const IssueNavigation = ({ issue }: { issue: Issue }) => {
    return (
        <div className="flex justify-content-between align-items-center mb-3 pt-2 border-top-1 surface-border flex-wrap gap-2">
            <div>
                {issue.prev && (
                    <Link to={`/issues/${issue.prev}`} className="no-underline">
                        <Button
                            icon="pi pi-chevron-left"
                            label="Edellinen"
                            className="p-button-outlined p-button-sm"
                            size="small"
                        />
                    </Link>
                )}
            </div>
            <div>
                {issue.next && (
                    <Link to={`/issues/${issue.next}`} className="no-underline">
                        <Button
                            icon="pi pi-chevron-right"
                            iconPos="right"
                            label="Seuraava"
                            className="p-button-outlined p-button-sm"
                            size="small"
                        />
                    </Link>
                )}
            </div>
        </div>
    );
};

const IssueInfo = ({ issue }: IssueInfoProps) => {
    // Extract contributions by role
    const editorContributions = issue.contributors
        .filter(contrib => contrib.role.id === ContributionType.Päätoimittaja);

    const coverArtistContributions = issue.contributors
        .filter(contrib => contrib.role.id === ContributionType.Kansikuva);

    return (
        <div className="col-12 lg:col-9 mb-3">
            <h1 className="mt-0 text-2xl sm:text-3xl lg:text-4xl uppercase" style={{ lineHeight: '1.1' }}>
                {issue.magazine.name} {issue.cover_number}
                <br />
                <div className="mt-0 text-base sm:txt-lg ml-1">{issue.title}</div>
            </h1>
            {editorContributions && editorContributions.length > 0 && (
                <div className="mb-2">
                    {editorContributions.map((contrib, index) => (
                        <span key={`editor-${contrib.person.id}-${index}`}>
                            <Link
                                to={`/people/${contrib.person.id}`}
                                className="text-primary hover:text-primary-700"
                            >
                                {contrib.person.alt_name || contrib.person.name}
                            </Link>
                            {contrib.real_person?.id ? (
                                <> (oik. <Link to={`/people/${contrib.real_person.id}`} className="text-primary hover:text-primary-700">{contrib.real_person.name}</Link>)</>
                            ) : null}
                            {contrib.description && ` (${contrib.description})`}
                            {!contrib.description && " (päätoimittaja)"}
                            {index < editorContributions.length - 1 && " & "}
                        </span>
                    ))}
                </div>
            )}
            {coverArtistContributions && coverArtistContributions.length > 0 && (
                <div className="mb-2">
                    {coverArtistContributions.map((contrib, index) => (
                        <span key={`cover-artist-${contrib.person.id}-${index}`}>
                            <Link
                                to={`/people/${contrib.person.id}`}
                                className="text-primary hover:text-primary-700"
                            >
                                {contrib.person.alt_name || contrib.person.name}
                            </Link>
                            {contrib.real_person?.id ? (
                                <> (oik. <Link to={`/people/${contrib.real_person.id}`} className="text-primary hover:text-primary-700">{contrib.real_person.name}</Link>)</>
                            ) : null}
                            {contrib.description && ` (${contrib.description})`}
                            {!contrib.description && " (kansikuva)"}
                            {index < coverArtistContributions.length - 1 && " & "}
                        </span>
                    ))}
                </div>
            )}
            <div>
                {issue.pages && issue.pages > 0 ? issue.pages + " sivua." : ""}
                {issue.size ? " " + issue.size.name + "." : ""}
            </div>
            <div className="mt-2">
                {issue.notes && issue.notes !== "" && (
                    <div className="html-content" dangerouslySetInnerHTML={safeHtml(issue.notes)} />
                )}
            </div>
        </div>
    )
}

export const IssuePage = ({ id: issue_id }: IssueProps) => {
    const user = useMemo(() => getCurrenUser(), []);
    const [queryEnabled, setQueryEnabled] = useState(true);
    const [issueFormVisible, setIssueFormVisible] = useState(false);
    const [shortsFormVisible, setShortsFormVisible] = useState(false);
    const [articleFormVisible, setArticleFormVisible] = useState(false);
    const toast = useRef<Toast>(null);
    const queryClient = useQueryClient();
    const params = useParams();
    let issueId = "";
    // if (toast === undefined) {
    //     toast = useRef<Toast>(null);
    // }
    try {
        issueId = selectId(params, issue_id);
    } catch (e) {
        console.log(`${e} short`);
    }
    const { isLoading, data, error: loadError, refetch: reloadMain } = useQuery({
        queryKey: ['issue', issueId],
        queryFn: () => getIssue(issueId !== undefined ? issueId : null, user),
        enabled: queryEnabled
    })


    const delIssue = async (id: string | null) => {
        await deleteIssue(id).then(response => {
            if (response?.status === 200) {
                onUpload('success', 'Numero poistettu onnistuneesti');
                // toast.current?.show({
                //     severity: 'info',
                //     summary: 'Numero poistettu onnistuneesti'
                // });
                // onSubmitCallback(true, 'Numero poistettu onnistuneesti');
            } else {
                onUpload('error', 'Numeroa ei poistettu');
                // toast.current?.show({
                //     severity: 'error',
                //     summary: 'Numeroa ei poistettu',
                //     detail: response?.response,
                //     sticky: true
                // });
            }
        });
    }

    const confirmDelete = (event: any) => {
        confirmPopup({
            target: event.currentTarget,
            message: "Haluatko varmasti poistaa numeron?",
            icon: "pi pi-exclamation-triangle",
            acceptClassName: "p-button-danger",
            accept: () => {
                delIssue(issueId);
            },
            reject: () => {
                onUpload('error', 'Numeroa ei poistettu');
                // toast.current?.show({
                //     severity: 'info',
                //     summary: 'Numeroa ei poistettu'
                // });
            }
        })
    }

    // Plain functions, not useCallback: nothing below is memoized, and
    // recreating them each render keeps them from closing over a stale issueId.
    const onDialogHide = () => {
        setIssueFormVisible(false);
        queryClient.invalidateQueries({ queryKey: ['issue', issueId] });
        setQueryEnabled(true);
    };

    const onUpload = (severity: "success" | "info" | "warn" | "error", message: string) => {
        toast?.current?.show({
            severity: severity,
            summary: '',
            detail: message
        })
        queryClient.invalidateQueries({ queryKey: ['issue', issueId] });
    };

    const onFormSubmit = (success: boolean, message: string) => {
        if (!success) {
            console.log(message);
        }
        onDialogHide();
        setQueryEnabled(true);
    };

    const onDialogShow = () => {
        setIssueFormVisible(true);
        setQueryEnabled(false);
    }

    const [imageIdx, setImageIdx] = useState(0);

    const saveImage = async (event: FileUploadHandlerEvent) => {
        try {
            // Phone photos are large and may not be JPEG.
            const file = await prepareCoverUpload(event.files[0]);
            const response = await uploadIssueImage(issueId, file, file.name);
            if (response?.status === 200) {
                onUpload('success', 'Kansi lisätty onnistuneesti');
            } else {
                onUpload('error', 'Virhe kantta lisättäessä');
            }
        } catch (err) {
            // prepareCoverUpload throws a readable Finnish message.
            const detail = err instanceof Error && !axios.isAxiosError(err)
                ? `: ${err.message}` : '';
            onUpload('error', `Virhe kantta lisättäessä${detail}`);
        } finally {
            event.options.clear();
        }
    };

    const deleteImage = (_itemId: string | number, imageId: number) => {
        deleteIssueImage(issueId, imageId).then(response => {
            if (response?.status === 200) {
                onUpload('success', 'Kansi poistettu onnistuneesti');
            } else {
                onUpload('error', 'Virhe kantta poistettaessa');
            }
        });
    };

    const onShortsShow = () => {
        setShortsFormVisible(true);
    }

    const onShortsHide = () => {
        setShortsFormVisible(false);
        queryClient.invalidateQueries({ queryKey: ['issue', issueId] });
    }

    

    const onArticlesHide = () => {
        setArticleFormVisible(false);
        queryClient.invalidateQueries({ queryKey: ['issue', issueId] });
    }

    const dialItems = [
        {
            label: 'Muokkaa',
            icon: 'pi pi-pencil',
            command: () => setIssueFormVisible(true)
        },
        {
            label: 'Artikkelit ja novellit',
            icon: 'pi pi-list',
            command: () => onShortsShow()
        },
        {
            label: 'Poista numero',
            icon: 'pi pi-trash',
            command: () => confirmDelete(issueId)
        }
    ];


    if (loadError) {
        return <LoadError error={loadError} notFoundTitle="Numeroa ei löytynyt" onRetry={() => reloadMain()} />;
    }
    if (!data) return null;

    return (
        <main className="issue-page">
            {isLoading ?
                <div className="progressbar">
                    <ProgressSpinner />
                </div>
                :
                <>
                    <Toast ref={toast} />
                    <ConfirmPopup />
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
                    <FormDialog maximizable blockScroll
                        className="w-full xl:w-6"
                        visible={issueFormVisible}
                        onShow={onDialogShow}
                        onHide={onDialogHide}
                        header="Muokkaa numeroa">
                        <IssueForm
                            issueid={issueId}
                            magazineid={data.magazine.id}
                            onSubmitCallback={onFormSubmit}
                        />
                    </FormDialog>
                    <FormDialog maximizable blockScroll className="w-full xl:w-9"
                        header={<FormTitle action="Artikkelit ja novellit" name={data ? `${data.magazine.name} ${data.cover_number}` : undefined} />}
                        visible={shortsFormVisible}
                        //onShow={() => onShortsShow()}
                        onHide={() => onShortsHide()}
                    >
                        <IssueShortsPicker
                            id={data.id?.toString()}
                            onClose={() => onShortsHide()}
                        />
                    </FormDialog>
                    <Dialog maximizable blockScroll className="w-full xl:w-9"
                        header="Artikkelien muokkaus"
                        visible={articleFormVisible}
                        //onShow={() => onArticlesShow()}
                        onHide={() => onArticlesHide()}
                    >
                    </Dialog>
                    <div className="grid">
                        <div className="col-12">
                            <Card className="shadow-3">
                                <div className="grid pl-2 pr-2 pt-0">
                                    <div className="col-12 lg:col-9">
                                        <div className="flex-column">
                                            <IssueInfo issue={data} />
                                            <IssueNavigation issue={data} />
                                        </div>
                                    </div>
                                    <div className="col-12 lg:col-3">
                                        {(data.images.length > 0 && issueId) ?
                                            <ImageView
                                                itemId={issueId}
                                                alt={`${data.magazine.name} ${data.cover_number}, kansikuva`}
                                                images={[...data.images].sort((a, b) => a.id - b.id)}
                                                idx={imageIdx}
                                                saveFunc={saveImage}
                                                deleteFunc={deleteImage}
                                                onUpload={saveImage}
                                                idxCb={setImageIdx}
                                                editionCount={1}
                                            />
                                        : isAdmin(user) &&
                                            <FileUpload
                                                id={"issue-image-" + issueId}
                                                mode="basic"
                                                accept='image/*'
                                                name="image"
                                                uploadLabel='Lisää kuva'
                                                auto
                                                customUpload
                                                uploadHandler={saveImage}
                                            />
                                        }
                                    </div>
                                </div>
                                {/* Links section */}
                                {data.link && (
                                    <div className="mt-4 pt-3 border-top-1 surface-border">
                                        <div className="flex flex-wrap gap-3">
                                            <a
                                                href={data.link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="no-underline text-primary hover:text-primary-700 flex align-items-center gap-2"
                                            >
                                                <span>{data.link}</span>
                                            </a>
                                        </div>
                                    </div>
                                )}
                                <div className="mt-4 pt-3 border-top-1 surface-border">
                                    <div className="flex flex-wrap gap-3">
                                        <Link to={`/magazines/${data.magazine.id}`}
                                            className="no-underline text-primary hover:text-primary-700 flex align-items-center gap-2"
                                        >Takaisin</Link>
                                    </div>
                                </div>

                            </Card>
                        </div>
                        <div className="col-12">
                            <TabView className="shadow-2" scrollable={true}>
                                <TabPanel header="Sisältö" leftIcon="pi pi-book">
                                    <div className="card">
                                        {data.stories.length > 0 && (
                                            <div className="p-ml-3">
                                                {data.stories.map((story) => (
                                                    <div key={story.id + data.id}>
                                                        <ShortSummary key={story.id}
                                                            short={story}
                                                        />
                                                    </div>
                                                )
                                                )
                                                }
                                            </div>
                                        )
                                        }

                                    </div>
                                </TabPanel>
                            </TabView>
                        </div>
                    </div>
                </>
            }
        </main>
    )
}
