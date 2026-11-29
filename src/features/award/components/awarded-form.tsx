import { useForm } from '@tanstack/react-form'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ProgressSpinner } from 'primereact/progressspinner';
import { Award, AwardCategory, Awarded, AwardedRowData } from '../types';
import { getApiContent, postApiContent } from '@services/user-service';
import { useEffect, useMemo, useRef, useState } from 'react';
import { User } from '@features/user';
import { getCurrenUser } from '@services/auth-service';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { AutoComplete } from 'primereact/autocomplete';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';
import { useFormDialog } from '@components/forms/form-dialog';
import { FormCell, FormRow, FormRows } from '@components/forms/form-field';
import { saveErrorMessage } from '@components/forms/form-dialog-utils';

interface AwardFormProps {
    workId?: string,
    personId?: string,
    shortId?: string
    onClose: () => void
}

const fetchWorkAwarded = async (id: string | null, user: User): Promise<Awarded[]> => {
    if (id === null) {
        return [];
    }
    const response = await getApiContent('works/' + id + '/awarded', user)
        .then(response => response.data)
        .catch((error) =>
            console.error(error));
    return response;
}

const fetchPersonAwarded = async (id: string | null, user: User): Promise<Awarded[]> => {
    if (id === null) {
        return [];
    }
    const response = await getApiContent('people/' + id + '/awarded', user)
        .then(response => response.data)
        .catch((error) =>
            console.error(error));
    return response;
}

const fetchShortAwarded = async (id: string | null, user: User): Promise<Awarded[]> => {
    if (id === null) {
        return [];
    }
    const response = await getApiContent('shorts/' + id + '/awarded', user)
        .then(response => response.data)
        .catch((error) =>
            console.error(error));
    return response;
}

export const AwardedForm = (props: AwardFormProps) => {
    const user = useMemo(() => getCurrenUser(), []);
    const thisId = props.workId ? props.workId : props.personId ? props.personId : props.shortId;
    if (!thisId || user === null) {
        return <div>Invalid ID</div>
    }
    return <AwardedFormContent {...props} thisId={thisId} user={user} />;
}

// Split from AwardedForm so the validity check above doesn't come before
// hooks (hooks must run unconditionally, in the same order).
const AwardedFormContent = ({ workId, personId, onClose, thisId, user }: AwardFormProps & { thisId: string, user: User }) => {
    const itemType = workId ? "work" : personId ? "person" : "story";
    const typeId = workId ? 1 : personId ? 0 : 2;
    const [filteredAwards, setFilteredAwards] = useState([]);
    const [categories, setCategories] = useState<AwardCategory[]>([]);
    const toastRef = useRef<Toast>(null);
    const queryClient = useQueryClient();

    const defaultValues = {
        id: 0,
        award: { id: 0, name: "" },
        year: 0,
        category: { id: 0, name: "", type: 0 },
        person: { id: itemType === "person" ? thisId : 0, name: "" },
        work: { id: itemType === "work" ? thisId : 0, title: "" },
        story: { id: itemType === "story" ? thisId : 0, title: "" }
    } as AwardedRowData;

    useEffect(() => {
        const getCategories = async (user: User) => {
            const response = await getApiContent('awards/categories/' + itemType, user)
                .then(response => response.data)
                .catch((error) =>
                    console.error(error));
            setCategories(response);
        }
        if (user)
            getCategories(user);
    }, [user, itemType])

    // const categories = useQuery({
    //     queryKey: ['categories'],
    //     queryFn: () => getCategories(user)
    // });

    const { data, isLoading } = useQuery({
        queryKey: ['awarded', thisId],
        queryFn: async () => {
            return itemType == "work" ? (await fetchWorkAwarded(thisId, user)).filter((awarded: Awarded) => awarded.category.type === typeId) :
                itemType == "person" ? (await fetchPersonAwarded(thisId, user)).filter((awarded: Awarded) => awarded.category.type === typeId) :
                    itemType == "story" ? (await fetchShortAwarded(thisId, user)).filter((awarded: Awarded) => awarded.category.type === typeId) : [];
        }
    })

    

    const dialog = useFormDialog();
    const form = useForm({
        defaultValues: {
            id: data ? thisId : 0,
            type: typeId,
            awards:
                data?.map((awarded: Awarded) => ({
                    id: Number(awarded.id || 1),
                    year: Number(awarded.year || 0),
                    award: awarded.award,
                    category: awarded.category,
                    person: awarded.person || { id: thisId, name: "" },
                    work: awarded.work,
                    story: awarded.story
                })) as AwardedRowData[]
                ??
                [{
                    id: 0,
                    year: 1,
                    award: { id: 0, name: "", description: "", domestic: false, categories: [] } as Pick<Award, 'id' | 'name' | 'description' | 'domestic'>,
                    category: { id: 0, name: '', type: 0 } as Pick<AwardCategory, 'id' | 'name' | 'type'>,
                    person: { id: itemType === "person" ? thisId : 0, name: "" },
                    work: { id: itemType === "work" ? thisId : 0, title: "" },
                    story: { id: itemType === "story" ? thisId : 0, title: "" }
                }] as AwardedRowData[],
        },
        onSubmit: async ({ value }) => {
            dialog?.clearError();
            // the API helper rejects a failed request; before forms.md step 1 that went unhandled
            const response = await postApiContent('awarded', value, user).catch(error => error);
            if (response?.status === 200) {
                queryClient.invalidateQueries({ queryKey: ['awarded', thisId] });
                onClose();
            } else if (dialog) {
                dialog.fail(saveErrorMessage(response));
            } else {
                toastRef.current?.show({
                    severity: 'error',
                    summary: 'Tallentaminen epäonnistui',
                    detail: saveErrorMessage(response),
                    life: 6000,
                });
            }
        }
    })

    // unsaved changes told to the FormDialog when it closes, which then asks first (forms.md step 1)
    useEffect(() => {
        if (!dialog) return;
        dialog.clearError();
        return dialog.register(() => (form.store.state.isDirty ? ['awards'] : []));
    }, [dialog, form]);

    const filterAwards = async (event: any) => {
        const url = "awards/filter/" + event.query;
        const response = await getApiContent(url, user);
        const awards = response.data;
        setFilteredAwards(awards);
    }


    if (!data || isLoading) {
        return <ProgressSpinner />
    }
    console.log(data);
    return (
        <div className="card mt-3">
            <Toast ref={toastRef} />
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    form.handleSubmit();
                }}
            >
                <form.Field
                    name="id"
                    children={() => {
                        return (
                            <InputText
                                value={thisId}
                                name="id"
                                type="hidden"
                            />
                        )
                    }}
                />
                <form.Field
                    name="type"
                    children={() => {
                        return (
                            <InputText
                                value={typeId.toString()}
                                name="id"
                                type="hidden"
                            />
                        )
                    }}
                />
                <form.Field name="awards" mode="array">
                    {(field) => (
                        // the shared rows (forms.md step 4): column names, a named delete per row, the add button under them
                        <FormRows id="awards" label="Palkinnot" hideLabel columns={["Vuosi", "Palkinto", "Kategoria"]}
                            template="minmax(0, 0.7fr) minmax(0, 2fr) minmax(0, 1.6fr)" addLabel="Lisää palkinto"
                            onAdd={() => field.pushValue(defaultValues)} empty={!field.state.value?.length}>
                            {field.state.value?.map((row: AwardedRowData, i: number) => (
                                <FormRow key={`award-row-${i}`} onRemove={() => field.removeValue(i)}
                                    removeLabel={`Poista palkinto ${[row.award?.name, row.year > 1 ? row.year : null].filter(Boolean).join(" ") || i + 1}`}>
                                    <FormCell label="Vuosi">
                                        <form.Field key={`awardyear-${i}`} name={`awards[${i}].year`}>
                                            {(subField) => (
                                                <InputNumber value={subField.state.value} onChange={(e) => subField.handleChange(e.value ?? 0)}
                                                    useGrouping={false} name="year" aria-label="Vuosi" className="w-full" inputClassName="w-full" />
                                            )}
                                        </form.Field>
                                    </FormCell>
                                    <FormCell label="Palkinto">
                                        <form.Field key={`award-${i}`} name={`awards[${i}].award`}>
                                            {(subField) => (
                                                <AutoComplete value={subField.state.value} field="name" completeMethod={filterAwards}
                                                    suggestions={filteredAwards} onSelect={(e) => { subField.handleChange(e.value) }}
                                                    onChange={(e) => { subField.handleChange(e.value); }} minLength={3} aria-label="Palkinto"
                                                    delay={300} className="w-full" inputClassName="w-full" />
                                            )}
                                        </form.Field>
                                    </FormCell>
                                    <FormCell label="Kategoria">
                                        <form.Field key={`category-${i}`} name={`awards[${i}].category`}>
                                            {(subField) => (
                                                <Dropdown aria-label="Kategoria" ariaLabel="Kategoria" options={categories} id={subField.name}
                                                    value={subField.state.value} optionLabel="name" placeholder="Valitse" className="w-full"
                                                    onChange={(e) => subField.handleChange(e.value)} onBlur={subField.handleBlur} />
                                            )}
                                        </form.Field>
                                    </FormCell>
                                </FormRow>
                            ))}
                        </FormRows>
                    )}
                </form.Field>
                <form.Subscribe
                    selector={(state) => [state.canSubmit, state.isSubmitting]}
                    children={([canSubmit, isSubmitting]) => (
                        <Button type="submit"
                            disabled={!canSubmit || !!isSubmitting}
                            aria-busy={!!isSubmitting}
                            className='w-full justify-content-center'>
                            {isSubmitting ? 'Tallennetaan…' : 'Tallenna'}
                        </Button>
                    )}
                />
            </form>
        </div>
    )
}