import { SaveButton, useFormChanges, useFormDialog } from '@components/forms/form-dialog';
import { saveErrorMessage } from '@components/forms/form-dialog-utils';
import { FormProvider, useForm } from "react-hook-form";
import { TagFormData, TagType } from '../types';
import { useEffect, useMemo, useState } from 'react';
import { getCurrenUser } from '@services/auth-service';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ProgressSpinner } from 'primereact/progressspinner';
import { ProgressBar } from 'primereact/progressbar';
import { getTagTypes } from '@api/tag/get-tag-types';
import { getTagFormData } from '@api/tag/get-tag-form-data';
import { updateTag } from '@api/tag/update-tag';
import { FormInputText } from '@components/forms/field/form-input-text';
import { FormDropdown } from '@components/forms/field/form-dropdown';
import { FormEditor } from '@components/forms/field/form-editor';

interface FormProps {
    tagId: number | null,
    onSubmitCallback: ((status: boolean, message: string) => void)
}

interface FormObjectProps {
    onSubmit: any
    saving: boolean,
    data: TagFormData,
    types: TagType[]
}

export const SfTagForm = (props: FormProps) => {
    const user = useMemo(() => getCurrenUser(), []);
    const [types, setTypes] = useState<TagType[]>([]);

    useEffect(() => {
        async function getTypes() {
            const response = await getTagTypes(user);
            setTypes(response);
        }
        getTypes();
    }, [user])

    const { isLoading, data } = useQuery({
        queryKey: ['tags', props.tagId],
        queryFn: () => getTagFormData(props.tagId, user)
    })


    // in a FormDialog a failed save is shown there and the dialog stays open (forms.md step 1)
    const dialog = useFormDialog();
    const { mutate, isPending } = useMutation({
        onMutate: () => dialog?.clearError(),
        mutationKey: ['tag', props.tagId],
        mutationFn: (data: any) => updateTag(data, user),
        onSuccess: () => {
            props.onSubmitCallback(true, "");
        },
        onError: (error: any) => {
            if (dialog) dialog.fail(saveErrorMessage(error));
            else props.onSubmitCallback(false, saveErrorMessage(error));
        }
    })

    if (isLoading) {
        return (
            <ProgressSpinner />
        )
    }

    return (
        <>
            {data ? (
                <FormObject
                    onSubmit={mutate}
                    saving={isPending}
                    data={data}
                    types={types}
                />
            )
                :
                <ProgressBar />
            }
        </>
    )
}

const FormObject = ({ onSubmit, saving, data, types }: FormObjectProps) => {

    const editor_style: React.CSSProperties = { height: '320px' };

    const methods = useForm<TagFormData>({ defaultValues: data });
    useFormChanges(methods);
    return (
        <div className="card mt-3">
            <FormProvider {...methods}>
                <form onSubmit={
                    methods.handleSubmit(
                        (values) => onSubmit(values, { onSuccess: () => methods.reset() }))}>
                    <div className="grid mt-3 col">
                        <FormInputText
                            name="name"
                            methods={methods}
                            label="Nimi"
                            autoFocus
                        />
                    </div>
                    <div className="grid mt-3 col">
                        <FormDropdown
                            name="type"
                            methods={methods}
                            label="Tyyppi"
                            options={types}
                        />
                    </div>
                    <div className="field col-12">
                        <FormEditor
                          label="Kuvaus"
                            name="description"
                            methods={methods}
                            style={editor_style}
                            disabled={false}
                        />
                    </div>
                    <div className="grid col">
                        <SaveButton saving={saving} label="Vaihda" />
                    </div>

                </form>
            </FormProvider>
        </div >
    )
}
