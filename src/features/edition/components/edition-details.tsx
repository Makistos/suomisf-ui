import React, { useState, useRef, useMemo } from 'react';
import { Link } from "react-router-dom";

import { Button } from 'primereact/button';
import { FormDialog } from "@components/forms/form-dialog";
import { FormTitle } from "@components/forms/form-field";
import { confirmPopup, ConfirmPopup } from 'primereact/confirmpopup';
import { Toast } from 'primereact/toast';
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { LinkList } from "../../../components/link-list";
import { EditionProps } from "../types";
import { Tooltip } from "primereact/tooltip";
import { EditionVersion } from "../utils/edition-version";
import { EditionForm } from './edition-form';
import { deleteApiContent, getApiContent, postApiContent } from '../../../services/user-service';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Contribution } from '../../../types/contribution';
import { EditionShortsPicker } from '../../short/components/shorts-picker';
import { isDisabled } from '../../../components/forms/forms';
import { getCurrenUser } from '../../../services/auth-service';
import { isAdmin } from '../../user';
import { ISBN } from '../types';
import { Binding } from '../../../types/binding';
import { EditionOwnership } from './edition-ownership';
import { EditionOwnersPanel } from './edition-owners-panel';
import { editionIsOwned } from '../utils/edition-is-owned';
import { EditionPricesDialog } from './edition-prices-dialog';
import { EditionWishlist } from './edition-wishlist';

type Props = EditionProps &
{ onSubmitCallback: ((status: boolean, message: string) => void) };


/**
 * Generates a list of contributors based on their contributions and role.
 *
 * @param contributions - An array of contributions.
 * @param role - The role ID of the contributors to filter.
 * @param description - The description to display before the contributor list.
 * @param showDescription - Flag to indicate whether to show the description or not.
 * @return The generated list of contributors.
 */
const contributorList = (contributions: Contribution[], role: number, description: string, showDescription: boolean) => {
    const contributors = contributions.filter(person => person.role.id === role);

    return (
        <>
            {contributors && contributors.length > 0 &&
                (<div>
                    <LinkList path="people" showDescription={showDescription}
                        separator=", "
                        defaultName={description}
                        items={contributors.map((item) => ({
                            id: item.person['id'],
                            name: item.person['name'],
                            alt_name: item.person['alt_name'] ? item.person['alt_name'] : item.person['name'],
                            description: (item.description && item.description !== null)
                                ? item.description : ""
                        }))} />.
                </div>
                )
            }
        </>
    )
}

/**
 * A function that takes an ISBN and returns a link to National Library
 * search pointing to this ISBN.
 *
 * @param {string} isbn - the ISBN input
 * @return {string} the link
 */
const nlLinkFromIsbn = (isbn: string): string => {
    return ("https://kansalliskirjasto.finna.fi/Search/Results?"
        + "limit=0&"
        + "filter%5B%5D=~language%3A%22fin%22&"
        + "filter%5B%5D=~format_ext_str_mv%3A%220%2FBook%2F%22&"
        + "&filter%5B%5D=~collection%3A%22FEN%22&"
        + "lookfor=" + encodeURIComponent(isbn))
        + "&type=AllFields"
}

interface IsbnStringProps {
    isbn: string | ISBN[];
    binding: Binding | undefined | null;
}

const IsbnString = ({ isbn, binding }: IsbnStringProps) => {
    const makeISBN = (isbnStr: string, binding: Binding | undefined | null, _idx: number) => {
        //return "ISBN" + " " + isbnStr + " " + ((binding && binding.id > 1) ? binding?.name : "")
        if (isbnStr.length > 0) {
            return (
                <>ISBN <Link target="_blank" to={nlLinkFromIsbn(isbnStr)}>{isbnStr}</Link> {(binding && binding.id > 1) ? binding.name : ""}
                </>
            )
        } else if (binding && binding.id > 1) {
            return (
                <>{(binding && binding.id > 1) ? binding.name : ""}
                </>
            )
        } else {
            return <></>
        }
    }

    return (
        <>
            {typeof (isbn) === "string" ? (
                <>
                    {makeISBN(isbn, binding, 0)}
                </>
            )
                :

                isbn.map((i, idx) => (
                    (i.isbn || i.binding) &&
                    <div key={i.isbn + idx}>
                        {makeISBN(i.isbn, i.binding, idx)}
                    </div>
                ))
            }
        </>
    )
}

const qualityColors: Record<string, string> = {
    Perfect: 'price-quality-perfect',
    Good: 'price-quality-good',
    Decent: 'price-quality-decent',
    Poor: 'price-quality-poor',
};
const qualityLabels: Record<string, string> = {
    Perfect: 'Täydellinen',
    Good: 'Hyvä',
    Decent: 'Kohtalainen',
    Poor: 'Heikko',
};

export const EditionDetails = ({ edition, work, card, onSubmitCallback, editionPrice }: Props) => {
    const user = useMemo(() => { return getCurrenUser() }, []);
    const [editVisible, setEditVisible] = useState(false);
    const [shortsFormVisible, setShortsFormVisible] = useState(false);
    const [pricesVisible, setPricesVisible] = useState(false);
    const canPrice = !!user && (isAdmin(user) || editionIsOwned(edition, user));

    const { data: pricesCountData, isError: pricesCountError } = useQuery({
        queryKey: ['edition', 'prices', 'count', edition.id],
        queryFn: async () => {
            const resp = await getApiContent(`edition/${edition.id}/antikvaari/prices/count`, user);
            return resp.data as { count: number };
        },
        enabled: canPrice && edition.combined === false,
        staleTime: 5 * 60 * 1000,
        retry: false,
    });
    // Fail-open: if the count query hasn't loaded yet or errors, enable the button
    // and let the dialog show "no prices" if needed.
    const hasPrices = pricesCountError || pricesCountData === undefined || (pricesCountData.count ?? 0) > 0;

    const [, setQueryEnabled] = useState(true);
    const [loading, setLoading] = useState(false);
    const [copying, setCopying] = useState(false);
    const toast = useRef<Toast>(null);

    const onDialogShow = () => {
        setEditVisible(true);
        setQueryEnabled(false)
    }

    const queryClient = useQueryClient();
    const onDialogHide = () => {
        setEditVisible(false);
    }

    const onFormSubmit = (status: boolean, message: string) => {
        onSubmitCallback(status, message);
        onDialogHide();
    }

    const onShortsShow = () => {
        setShortsFormVisible(true);
        setQueryEnabled(false)
    }

    const onShortsHide = () => {
        setShortsFormVisible(false);
        setQueryEnabled(true)
    }

    const deleteEdition = async (id: number) => {
        setLoading(true);
        if (id !== null) {
            await deleteApiContent("editions/" + id).then(
                result => {
                    if (result.status === 200) {
                        toast.current?.show(
                            {
                                severity: 'success',
                                summary: 'Painos poistettu'
                            });
                        setLoading(false);
                        // Refresh the page after successful deletion
                        setTimeout(() => {
                            window.location.reload();
                        }, 100);
                    } else {
                        toast.current?.show(
                            {
                                severity: 'error',
                                summary: 'Painosta ei poistettu',
                                detail: result.response,
                                sticky: true
                            });
                        setLoading(false);
                    }
                });
        }
    }

    const copyEdition = async (id: number) => {
        setCopying(true);
        if (id !== null) {
            await postApiContent(`editions/${id}/copy`, {}, user).then(
                result => {
                    if (result.status === 200) {
                        toast.current?.show(
                            {
                                severity: 'success',
                                summary: 'Painos kopioitu',
                                detail: 'Uusi painos luotu onnistuneesti'
                            });
                        queryClient.invalidateQueries();
                        setCopying(false);
                    } else {
                        toast.current?.show(
                            {
                                severity: 'error',
                                summary: 'Painosta ei kopioitu',
                                detail: result.response,
                                sticky: true
                            });
                        setCopying(false);
                    }
                });
        }
    }

    const confirmDelete = (event: any) => {
        confirmPopup({
            target: event.currentTarget,
            message: "Haluatko varmasti poistaa painoksen?",
            icon: "pi pi-exclamation-triangle",
            acceptClassName: "p-button-danger",
            accept: () => {
                deleteEdition(edition.id);
                queryClient.invalidateQueries();
                setLoading(false);
            },
            reject: () => {
                toast.current?.show({
                    severity: 'info',
                    summary: 'Painosta ei poistettu'
                });
            }
        })
    }

    const editionSize = (pages: number | undefined, size: number | undefined) => {
        if (!pages && !size) {
            return <></>
        }
        let str = "";
        if (pages) {
            str += pages + " sivua."
        }
        if (size) {
            str += " " + size + " cm."
        }
        return (<div>{str}</div>)
    }

    return (
        <div>
            <FormDialog maximizable blockScroll className="w-full xl:w-6"
                header={<FormTitle action="Muokkaa painosta" name={`${edition.title}${edition.editionnum ? `, ${edition.editionnum}. painos` : ""}${edition.pubyear ? ` ${edition.pubyear}` : ""}`} />}
                visible={editVisible}
                onShow={() => onDialogShow()}
                onHide={() => onDialogHide()}
            >
                {work && <EditionForm editionid={edition.id} work={work} onSubmitCallback={onFormSubmit} />}
            </FormDialog>
            <FormDialog maximizable blockScroll className='w-full xl:w-9'
                header={<FormTitle action="Novellit ja artikkelit" name={`${edition.title}${edition.editionnum ? `, ${edition.editionnum}. painos` : ""}${edition.pubyear ? ` ${edition.pubyear}` : ""}`} />}
                visible={shortsFormVisible}
                onShow={() => onShortsShow()}
                onHide={() => onShortsHide()}
            >
                <EditionShortsPicker id={edition.id.toString()} onClose={() => setShortsFormVisible(false)} />
            </FormDialog>
            <EditionPricesDialog
                edition={edition}
                workTitle={work?.title ?? undefined}
                visible={pricesVisible}
                onHide={() => setPricesVisible(false)}
            />
            {loading || copying ?
                <div className="progressbar"><ProgressSpinner /></div>
                :
                <>
                    <Toast ref={toast} />
                    <ConfirmPopup />
                    {card && (
                        <div className="flex align-items-baseline gap-2 mb-1">
                            <b><EditionVersion edition={edition} work={work} /></b>
                            {edition.pubyear && <span className="text-color-secondary">{edition.pubyear}</span>}
                        </div>
                    )}
                    {work != null && edition.title !== work.title &&
                        <i className="font-medium">{edition.title}</i>}
                    {edition.publisher && (
                        <div><Link to={`/publishers/${edition.publisher.id}`}>{edition.publisher.name}</Link>
                        {edition.printedin ? " (" + edition.printedin + ")." : "."}</div>)}
                    {contributorList(edition.contributions, 2, "Suom.", true)}
                    {edition.pubseries && (<div>
                        <Link to={`/pubseries/${edition.pubseries.id}`}>{edition.pubseries.name}</Link>
                        {edition.pubseriesnum && (<> {edition.pubseriesnum}</>)}
                        .</div>
                    )}
                    {editionSize(edition.pages, edition.size)}
                    {edition.misc && (<div>{edition.misc}</div>)}
                    {<IsbnString isbn={edition.isbn} binding={edition.binding} />}
                    {
                        edition.dustcover === 3 && (
                            <div>Kansipaperi.</div>
                        )
                    }
                    {
                        edition.coverimage === 3 &&
                        <div>Ylivetokannet.</div>
                    }
                    {contributorList(edition.contributions, 5, "Kuvitus", true)}
                    {contributorList(edition.contributions, 4, "Kansikuva", true)}
                    {edition.verified && isAdmin(user) &&
                        <div><b>Tarkastettu.</b></div>
                    }
                    <div>
                        {isAdmin(user) && edition.combined === false &&
                            <div>
                                <Button icon="pi pi-pencil" tooltip="Muokkaa" className="p-button-text" onClick={() => onDialogShow()} />
                                <Button icon="pi pi-copy" tooltip="Kopioi painos" className="p-button-text"
                                    onClick={() => copyEdition(edition.id)}
                                    disabled={isDisabled(user, loading || copying)} />
                                <Button icon="pi pi-trash" tooltip="Poista" className="p-button-text"
                                    onClick={confirmDelete}
                                    disabled={isDisabled(user, loading)} />
                                {work && work.stories && work.stories.length > 0 && (
                                    <Button icon="fa fa-list-ul" tooltip="Novellit ja artikkelit"
                                        className='p-button-text'
                                        onClick={() => onShortsShow()}
                                    />
                                )}
                            </div>
                        }
                        {user && edition.combined === false &&
                            <div className="flex flex-wrap align-items-center gap-2">
                                <EditionWishlist editionId={edition.id}
                                    initial={edition.wishlisted?.some(owner => owner.id === user.id)}
                                    workId={work?.id} />
                                <EditionOwnership editionId={edition.id} workId={work?.id} />
                                <EditionOwnersPanel editionId={edition.id} currentUserId={user.id} />
                                {editionPrice && (
                                    <>
                                        <Tooltip target=".edition-price-badge" />
                                        <span
                                            className={`edition-price-badge font-medium white-space-nowrap ${qualityColors[editionPrice.match_quality]}`}
                                            data-pr-tooltip={qualityLabels[editionPrice.match_quality]}
                                            data-pr-position="top"
                                        >
                                            ({editionPrice.best_price.toFixed(2)} €)
                                        </span>
                                    </>
                                )}
                                {canPrice && (
                                    <Button icon="pi pi-euro" tooltip="Hinnat"
                                        className={`p-button-text${hasPrices ? '' : ' text-400'}`}
                                        onClick={() => setPricesVisible(true)}
                                    />
                                )}
                            </div>
                        }
                    </div>
                </>
            }
        </div >
    );

};
