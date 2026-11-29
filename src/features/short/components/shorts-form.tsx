import { useEffect, useState, useMemo } from 'react';

import { useForm, RegisterOptions, FormProvider } from 'react-hook-form';
import { SaveButton, useFormChanges, useFormDialog } from '@components/forms/form-dialog';
import { saveErrorMessage } from '@components/forms/form-dialog-utils';
import { ProgressBar } from 'primereact/progressbar';
import { useMutation } from '@tanstack/react-query';

import { Short } from "../types";
import { HttpStatusResponse, getApiContent, postApiContent, putApiContent } from '../../../services/user-service';
import { getCurrenUser } from '../../../services/auth-service';
import { ShortForm } from '../types';
import { isDisabled } from '../../../components/forms/forms';
import { makeBriefContributor } from '../../../components/forms/makeBriefContributor';
import { FormInputNumber } from '../../../components/forms/field/form-input-number';
import { FormInputText } from '../../../components/forms/field/form-input-text';
import { FormEditor } from '../../../components/forms/field/form-editor';
import { FormDropdown } from '../../../components/forms/field/form-dropdown';
import { FormAutoComplete } from '../../../components/forms/field/form-auto-complete';
import { FormMultiSelect } from '../../../components/forms/field/form-multi-select';
import { ContributorField } from '../../../components/forms/contributor-field';
import { Contribution } from '../../../types/contribution';
import { emptyContributor } from '../../../components/forms/contributor-field';
import { removeDuplicateContributions } from '../../../utils';

// import { shortIsSf } from '../utils';

// type ShortFormType = Pick<Short, "id">

interface ShortFormProps {
    short: Short | null,
    onSubmitCallback: ((id: string, state: boolean) => void),
    onClose: () => void,
}

type FormObjectProps = {
    onSubmit: any;
    onClose: any;
    saving: boolean;
    methods: any;
    id: number | null | undefined;
}

export const ShortsForm = (props: ShortFormProps) => {
    const user = useMemo(() => { return getCurrenUser() }, []);
    let contributors: Contribution[] = [];

    if (props.short) {
        contributors = removeDuplicateContributions(props.short.contributors);
    }
    if (contributors.length === 0) {
        contributors = [emptyContributor];
    }
    const convToForm = (short: Short): ShortForm => ({
        id: short.id,
        title: short.title,
        orig_title: short.orig_title,
        lang: short.lang,
        pubyear: short.pubyear,
        type: short.type,
        notes: short.notes ?? '',
        genres: short.genres,
        contributors: makeBriefContributor(contributors),
        tags: short.tags
    });

    const defaultValues: ShortForm = {
        id: null,
        title: '',
        orig_title: '',
        lang: null,
        pubyear: "",
        type: null,
        notes: '',
        genres: [],
        contributors: contributors,
        tags: []
    }
    const formData = props.short ? convToForm(props.short) : defaultValues;

    const methods = useForm<ShortForm>({ defaultValues: formData });
    useFormChanges(methods);

    const updateShort = (data: ShortForm) => {
        const saveData = { data: data };
        if (data.id != null) {
            return putApiContent('shorts', saveData, user);
        } else {
            return postApiContent('shorts', saveData, user)
        }
    }

    // in a FormDialog a failed save is shown there and the dialog stays open (forms.md step 1)
    const dialog = useFormDialog();
    const { mutate, isPending } = useMutation({
        onMutate: () => dialog?.clearError(),
        mutationFn: (values: ShortForm) => updateShort(values),
        onSuccess: (data: HttpStatusResponse) => {
            const id = data.response;
            props.onSubmitCallback(id, false);

        },
        onError: (error: any) => {
            // before forms.md step 1 a failed save was only logged
            dialog?.fail(saveErrorMessage(error));
        }
    })

    return (
        <>
            {formData ? (
                <FormObject
                    onSubmit={mutate}
                    onClose={props.onClose}
                    saving={isPending}
                    methods={methods}
                    id={props.short?.id}
                />
            ) : <ProgressBar />
            }
        </>
    )
}

const FormObject = ({ onSubmit, saving, methods }: FormObjectProps) => {
    const user = useMemo(() => { return getCurrenUser() }, []);
    const [typeList, setTypeList] = useState([]);
    const [genres, setGenres] = useState([]);
    const [filteredLanguages, setFilteredLanguages] = useState([]);
    const [filteredTags, setFilteredTags] = useState([]);
    const required_rule: RegisterOptions = { required: "Pakollinen kenttä" };
    const disabled = isDisabled(user, false);

    useEffect(() => {
        async function getTypes() {
            const url = "shorttypes";
            const response = await getApiContent(url, user);
            setTypeList(response.data);
        }
        async function getGenres() {
            const url = "genres";
            const response = await getApiContent(url, user);
            setGenres(response.data);
        }
        // (These used to be wrapped in setLoading(true/false), but the fetches
        // aren't awaited, so the flag was cleared immediately - a no-op.)
        getTypes();
        getGenres();
    }, [user])

    async function filterLanguages(event: any) {
        const url = "filter/languages/" + event.query;
        const response = await getApiContent(url, user);
        setFilteredLanguages(response.data);
    }

    async function filterTags(event: any) {
        const url = "filter/tags/" + event.query;
        const response = await getApiContent(url, user);
        setFilteredTags(response.data);
    }

    return (
        <div className="card mt-3">
            {
                <FormProvider {...methods}>
                    <form onSubmit={methods.handleSubmit(onSubmit)}>
                        <div className="formgrid grid">
                            <div className="field col-12">
                                <FormInputText
                                    name="title"
                                    autoFocus
                                    methods={methods}
                                    label="Nimi"
                                    rules={required_rule}
                                    disabled={disabled}
                                    labelClass='required-field'
                                />
                            </div>
                            <div className="field col-12">
                                <FormInputText
                                    name="orig_title"
                                    methods={methods}
                                    label="Alkuperäinen nimi"
                                    disabled={disabled}
                                />
                            </div>
                            <div className="field col-12">
                                <FormEditor
                                  label="Muistiinpanot"
                                    name="notes"
                                    methods={methods}
                                    style={{ height: '150px' }}
                                    disabled={disabled}
                                />
                            </div>
                            <div className="field col-12">
                                <FormInputNumber
                                    name="pubyear"
                                    methods={methods}
                                    label="Alkuperäinen julkaisuvuosi"
                                    disabled={disabled}
                                />
                            </div>
                            <div className="field col-6">
                                <FormDropdown
                                    name="type"
                                    methods={methods}
                                    options={typeList}
                                    label="Tyyppi"
                                    rules={required_rule}
                                    labelClass='required-field'
                                    disabled={disabled}
                                    checked={false}
                                />
                            </div>
                            <div className="field col-6">
                                <FormAutoComplete
                                    name="lang"
                                    methods={methods}
                                    label="Kieli"
                                    completeMethod={filterLanguages}
                                    suggestions={filteredLanguages}
                                    // forceSelection={false}
                                    placeholder='Kieli'
                                />
                            </div>
                            <div className="field col-12">
                                <FormMultiSelect
                                    name="genres"
                                    methods={methods}
                                    label="Genret"
                                    options={genres}
                                    disabled={disabled}
                                />
                            </div>
                            <div className="field col-12">
                                <FormAutoComplete
                                    name="tags"
                                    methods={methods}
                                    label="Asiasanat"
                                    completeMethod={filterTags}
                                    suggestions={filteredTags}
                                    forceSelection={false}
                                    multiple={true}
                                    placeholder='Asiasanat'
                                    disabled={disabled}
                                />
                            </div>
                            <div className="field col-12 py-0">
                                <ContributorField
                                    id={"contributors"}
                                    disabled={disabled}
                                    contributionTarget="short"
                                />
                            </div>
                            {/* Poista is in the story page's admin menu, behind a confirmation (forms.md step 1) */}
                            <div className="field col-12">
                                <SaveButton saving={saving} disabled={disabled} />
                            </div>
                        </div>
                    </form>
                    {/* <DevTool control={methods.control} /> */}
                </FormProvider>
            }
        </div>
    )
}