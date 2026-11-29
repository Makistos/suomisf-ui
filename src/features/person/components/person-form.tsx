import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    FormProvider, useForm,
    RegisterOptions
} from 'react-hook-form';

import { SaveButton, useFormChanges, useFormDialog } from '@components/forms/form-dialog';
import { saveErrorMessage } from '@components/forms/form-dialog-utils';
import { useMutation } from '@tanstack/react-query';
import { ProgressBar } from 'primereact/progressbar';

import { Person, PersonFormData } from '../types';
import { getCurrenUser } from '../../../services/auth-service';
import { isDisabled } from '../../../components/forms/forms';
import { HttpStatusResponse, getApiContent, postApiContent, putApiContent } from '../../../services/user-service';
import { LinksField } from '../../../components/forms/links-field';
import { AliasesField } from '../../../components/forms/aliases-field';
import { FormInputText } from '../../../components/forms/field/form-input-text';
import { FormInputNumber } from '../../../components/forms/field/form-input-number';
import { FormAutoComplete } from '../../../components/forms/field/form-auto-complete';
import { FormEditor } from '../../../components/forms/field/form-editor';

type FormObjectProps = {
    onSubmit: any,
    saving: boolean,
    methods: any,
}

interface PersonFormProps {
    data: Person | null,
    onSubmitCallback: (id?: string) => void,
    /** When false, the form does not self-navigate to the created person.
     * Used when the caller (e.g. the admin menu) owns navigation so it can
     * unmount its dialog first and avoid a portal removeChild crash. */
    navigateOnSuccess?: boolean,
}

// Module-level so they keep their identity across renders (used as
// effect dependencies below).
const convToForm = (person: Person): PersonFormData => ({
    id: person.id,
    name: person.name,
    aliases: person.aliases,
    alt_name: person.alt_name,
    fullname: person.fullname,
    other_names: person.other_names,
    dob: person.dob,
    dod: person.dod,
    bio: person.bio,
    bio_src: person.bio_src,
    qid: person.qid,
    links: person.links.length > 0 ? person.links : [{ 'link': '', description: '' }],
    nationality: person.nationality
});

const defaultValues: PersonFormData = {
    id: null,
    name: '',
    aliases: [],
    alt_name: '',
    fullname: '',
    other_names: '',
    dob: null,
    dod: null,
    bio: '',
    bio_src: '',
    qid: '',
    links: [{ link: '', description: '' }],
    nationality: null
}

export const PersonForm = (props: PersonFormProps) => {
    const user = useMemo(() => { return getCurrenUser() }, []);

    const navigate = useNavigate();

    const formData = props.data ? convToForm(props.data) : defaultValues;
    const methods = useForm<PersonFormData>({ defaultValues: formData });
    useFormChanges(methods);
    const { reset } = methods;

    useEffect(() => {
        reset(props.data ? convToForm(props.data) : defaultValues);
    }, [props.data, reset]);

    const updatePerson = (data: PersonFormData) => {
        // The form always has one link row; don't save it empty.
        const saveData = { data: { ...data, links: (data.links ?? []).filter(l => l.link?.trim()) } };
        if (data.id != null) {
            return putApiContent('people', saveData, user);
        } else {
            return postApiContent('people', saveData, user);
        }
    }

    // in a FormDialog a failed save is shown there and the dialog stays open (forms.md step 1)

    const dialog = useFormDialog();

    const { mutate, isPending } = useMutation({

        onMutate: () => dialog?.clearError(),
        mutationFn: (values: PersonFormData) => updatePerson(values),
        onSuccess: (data: HttpStatusResponse, variables) => {
            props.onSubmitCallback(variables.id === null ? String(data.response) : undefined);
            if (variables.id === null) {
                if (props.navigateOnSuccess !== false) {
                    navigate('/people/' + data.response, { replace: false })
                }
            } else if (data.status === 200) {

            } else {
                console.log(data.response);
                if (JSON.parse(data.response).data["msg"] !== undefined) {
                    const errMsg = JSON.parse(data.response).data["msg"];
                    //toast('error', 'Tallentaminen epäonnistui', errMsg);
                    console.log(errMsg);
                } else {
                    //toast('error', 'Tallentaminen epäonnistui', "Tuntematon virhe");
                }
            }
        },
        onError: (error: any) => {
            // before forms.md step 1 a failed save was only logged
            dialog?.fail(saveErrorMessage(error));
        }
    })

    

    return <>
        {formData ? (
            <FormObject
                onSubmit={mutate}
                saving={isPending}
                methods={methods}
            />
        ) :
            <ProgressBar />
        }
    </>
}

const FormObject = ({ onSubmit, saving, methods }: FormObjectProps) => {
    const user = useMemo(() => { return getCurrenUser() }, []);
    const [loading] = useState(false);
    const disabled = isDisabled(user, loading);
    const [filteredCountries, setFilteredCountries] = useState([]);

    async function filterCountries(event: any) {
        const url = "filter/countries/" + event.query;
        const response = await getApiContent(url, user);
        setFilteredCountries(response.data);
    }

    
    
    const required_rule: RegisterOptions = { required: "Pakollinen kenttä" };
    const editor_style: React.CSSProperties = { height: '320px' };
    

    return (
        <div className="card mt-3">
            <FormProvider {...methods}>
                <form onSubmit={methods.handleSubmit(onSubmit)}>
                    <div className="formgrid grid">
                        <div className="field col-12 lg:col-6">
                            <FormInputText
                                name="name"
                                methods={methods}
                                label="Nimi (sukunimi, etunimi)"
                                rules={required_rule}
                                autoFocus
                                disabled={disabled}
                                labelClass='required-field'
                            />
                        </div>
                        <div className="field col-12 lg:col-6">
                            <FormInputText
                                name="alt_name"
                                methods={methods}
                                label="Vaihtoehtoinen nimi (etunimi sukunimi)"
                                rules={required_rule}
                                disabled={disabled}
                                labelClass='required-field'
                            />
                        </div>
                        <div className="field col-12 lg:col-6">
                            <FormInputText
                                name="fullname"
                                methods={methods}
                                label="Koko nimi (etunimet sukunimet)"
                                disabled={disabled}
                            />
                        </div>
                        <div className="field col-12 lg:col-6">
                            <FormInputText
                                name="other_names"
                                methods={methods}
                                label="Muita käytettyjä nimen muotoja"
                                disabled={disabled}
                            />
                        </div>
                        <div className="field col-12">
                            <AliasesField disabled={disabled} />
                        </div>
                        <div className="field col-3">
                            <FormInputNumber
                                name="dob"
                                methods={methods}
                                label="Syntymävuosi"
                                disabled={disabled}
                            />
                        </div>
                        <div className="field col-3">
                            <FormInputNumber
                                name="dod"
                                methods={methods}
                                label="Kuolinvuosi"
                                disabled={disabled}
                            />
                        </div>
                        <div className="field col-12 lg:col-6">
                            <FormAutoComplete
                                name="nationality"
                                methods={methods}
                                label="Kansallisuus"
                                completeMethod={filterCountries}
                                suggestions={filteredCountries}
                                forceSelection={false}
                                placeholder='Kansallisuus'
                                disabled={disabled}
                            />
                        </div>
                        <div className="field col-12">
                            <LinksField
                                id={"links"}
                                disabled={disabled}
                                linkType="person"
                            />
                        </div>

                        <div className="field col-12">
                            <FormEditor
                              label="Kuvaus"
                                name="bio"
                                methods={methods}
                                style={editor_style}
                                disabled={disabled}
                            />
                        </div>
                        <div className='field col-12'>
                            <FormInputText
                                name="bio_src"
                                methods={methods}
                                label="Lähde"
                                disabled={disabled}
                            />
                        </div>
                        <div className='field col-12 lg:col-6'>
                            <FormInputText
                                name="qid"
                                methods={methods}
                                label="Wikidata QID (esim. Q12345)"
                                disabled={disabled}
                            />
                        </div>
                        <SaveButton saving={saving} disabled={disabled} />
                    </div>
                </form>
            </FormProvider>

        </div>
    )
}