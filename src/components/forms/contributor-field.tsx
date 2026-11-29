import React, { useState, useEffect, useEffectEvent, useMemo } from "react";
import { Controller, useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { AutoComplete } from "primereact/autocomplete";
import { InputText } from "primereact/inputtext";
import { classNames } from "primereact/utils";
import { Dropdown } from "primereact/dropdown";

import { PersonBrief } from "../../features/person";
import { Contributor } from "../../types/contributor";
import { getApiContent } from "../../services/user-service";
import { getCurrenUser } from "../../services/auth-service";
import { Contribution } from "../../types/contribution";
import { FormCell, FormRow, FormRows } from "./form-field";

interface ContributorFieldProps {
    id: string,
    // control: Control<T>,
    // register: UseFormRegister<T>
    defValues?: Contribution[],
    contributionTarget: string,
    disabled: boolean,
    /** When the form's section heading already says "Tekijät". */
    hideLabel?: boolean
}
// interface ContributorFieldProps {
//     id: string,
//     control: Control<WorkFormData>,
//     register: UseFormRegister<WorkFormData>,
//     defValues?: Contribution[],
//     disabled: boolean
// }

type ContributorFieldPair = Pick<Contributor, "id" | "name">;

export const emptyContributor: Contribution = {
    person: {
        name: '',
        id: 0,
        alt_name: '',
        fullname: '',
    },
    role: { name: '', id: 0 },
    description: "",
    real_person: {
        name: '',
        id: 0,
        alt_name: '',
        fullname: '',
    },
}

interface ContributorRowProps {
    id: string,
    index: number,
    contributionTarget: string,
    disabled: boolean,
    onRemove: (index: number) => void,
}

// Module-level on purpose: when this was defined inside ContributorField,
// every re-render of the form created a new component type, so React
// remounted all rows (losing input state) and re-ran their mount effects,
// refetching roles and real names over and over.
const ContributorRow = ({ id, index, contributionTarget, disabled, onRemove }: ContributorRowProps) => {
    const user = useMemo(() => { return getCurrenUser() }, []);
    const [filteredPeople, setFilteredPeople] = useState<any>([]);
    const [roleList, setRoleList]: [ContributorFieldPair[],
        (roleList: ContributorFieldPair[]) => void]
        = useState<ContributorFieldPair[]>([]);
    const [realNameOptions, setRealNameOptions] = useState<PersonBrief[]>([]);

    const { control, setValue, getValues, resetField } = useFormContext();
    // the delete button names the row's person
    const person = useWatch({ control, name: `${id}.${index}.person` });

    async function fetchRealNames(personId: number, overwrite: boolean = false) {
        const response = await getApiContent(`people/${personId}/real-names`, user);
        const names: PersonBrief[] = response.data;
        setRealNameOptions(names);
        if (overwrite) {
            // Only the row's first load overwrites: the filled-in real name becomes the field's starting value, so it doesn't
            // count as an unsaved change (forms.md step 1: closing asks only about the admin's own edits).
            const path = `${id}.${index}.real_person`;
            if (names.length === 1) {
                resetField(path, { defaultValue: names[0] });
            } else if (names.length === 0) {
                resetField(path, { defaultValue: { name: '', id: 0, alt_name: '', fullname: '' } });
            }
        }
    }

    useEffect(() => {
        async function getRoles() {
            const url = "roles/" + contributionTarget;
            const response = await getApiContent(url, user);
            setRoleList(response.data);
        }
        getRoles();
    }, [contributionTarget, user])

    // Once per row: offer real names for the person the row starts with.
    const initRealNames = useEffectEvent(() => {
        const currentPerson = getValues(`${id}.${index}.person`);
        if (currentPerson?.id) {
            const currentRealPerson = getValues(`${id}.${index}.real_person`);
            fetchRealNames(currentPerson.id, !currentRealPerson?.id);
        }
    });
    useEffect(() => {
        // oxlint-disable-next-line react/set-state-in-effect -- one-time row initialisation from form values (effect event)
        initRealNames();
    }, [])

    async function filterPeople(event: any) {
        const url =
            "filter/people/" + event.query;
        // console.log("Person search url:" + url);
        const response = await getApiContent(url, user);
        const p = response.data;
        setFilteredPeople(p);
        return p;
    }

    return (
        <FormRow removeLabel={person?.name ? `Poista tekijä ${person.name}` : `Poista tekijä ${index + 1}`} onRemove={() => onRemove(index)}
            disabled={disabled}>
            <FormCell label="Henkilö">
                <Controller
                    name={`${id}.${index}.person` as const}
                    control={control}
                    render={({ field, fieldState }) => (
                        <AutoComplete
                            {...field}
                            field="name"
                            completeMethod={filterPeople}
                            suggestions={filteredPeople}
                            minLength={3}
                            placeholder="Henkilö"
                            aria-label="Henkilö"
                            forceSelection={false}
                            delay={300}
                            className={classNames(
                                { "p-invalid": fieldState.error },
                                "w-full"
                            )}
                            inputClassName="w-full"
                            disabled={disabled}
                            inputRef={field.ref}
                            onSelect={(e) => {
                                if (e.value?.id) {
                                    fetchRealNames(e.value.id);
                                }
                            }}
                            onClear={() => {
                                setRealNameOptions([]);
                                setValue(`${id}.${index}.real_person`, { name: '', id: 0, alt_name: '', fullname: '' });
                            }}
                        />
                    )}
                />
                {realNameOptions.length > 0 && (
                    <div className="mt-2">
                        <label className="form-rows-sublabel" htmlFor={`${id}-${index}-real`}>Oikea henkilö</label>
                        <Controller
                            name={`${id}.${index}.real_person` as const}
                            control={control}
                            render={({ field, fieldState }) => (
                                <Dropdown
                                    {...field}
                                    inputId={`${id}-${index}-real`}
                                    optionLabel="name"
                                    dataKey="id"
                                    value={field.value?.id ? field.value : null}
                                    options={realNameOptions}
                                    className={classNames(
                                        { "p-invalid": fieldState.error }, "w-full"
                                    )}
                                    placeholder="Oikea henkilö"
                                    disabled={disabled}
                                    focusInputRef={field.ref}
                                />
                            )}
                        />
                    </div>
                )}
            </FormCell>
            <FormCell label="Rooli">
                <Controller
                    name={`${id}.${index}.role` as const}
                    control={control}
                    render={({ field, fieldState }) => (
                        <Dropdown
                            {...field}
                            optionLabel="name"
                            id={field.value.id}
                            value={field.value}
                            options={roleList}
                            className={classNames(
                                { "p-invalid": fieldState.error }, "w-full"
                            )}
                            placeholder="Rooli"
                            aria-label="Rooli"
                            disabled={disabled}
                            focusInputRef={field.ref}
                        />
                    )}
                />
            </FormCell>
            <FormCell label="Lisätieto">
                <Controller
                    name={`${id}.${index}.description` as const}
                    control={control}
                    render={({ field, fieldState }) => (
                        <InputText
                            {...field}
                            value={field.value ? field.value : ""}
                            aria-label="Lisätieto"
                            className={classNames(
                                { "p-invalid": fieldState.error },
                                "w-full"
                            )}
                            disabled={disabled}
                        />
                    )}
                />
            </FormCell>
        </FormRow>
    )
}

export const ContributorField = (
    { id, disabled, contributionTarget = '', hideLabel }: ContributorFieldProps) => {
    const { control } = useFormContext();

    const { fields, append, remove } = useFieldArray({
        control,
        name: id
    })

    // const contributionSort = (a: Contribution, b: Contribution) => {
    //     if (a.role.id !== b.role.id) {
    //         if (a.role.id < b.role.id) return -1;
    //         return 1;
    //     }
    //     return -1;
    // }
    return (
        <FormRows id={id} label="Tekijät" columns={["Henkilö", "Rooli", "Lisätieto"]} template="minmax(0, 2fr) minmax(0, 1.3fr) minmax(0, 1.5fr)"
            addLabel="Lisää tekijä" onAdd={() => append(emptyContributor)} disabled={disabled} empty={fields.length === 0} hideLabel={hideLabel}>
            {fields.map((field, index) =>
                <ContributorRow key={field.id} id={id} index={index}
                    contributionTarget={contributionTarget}
                    disabled={disabled}
                    onRemove={remove} />
            )}
        </FormRows>
    )
}

