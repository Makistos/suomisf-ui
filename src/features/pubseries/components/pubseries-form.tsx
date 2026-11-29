import { useMemo } from "react";
import { getCurrenUser } from "../../../services/auth-service";
import { useNavigate } from "react-router-dom";
import { FormProvider, RegisterOptions, useForm } from "react-hook-form";
import { Pubseries, PubseriesFormData } from "../types";
import { HttpStatusResponse, postApiContent, putApiContent } from "../../../services/user-service";
import { useMutation } from "@tanstack/react-query";
import { ProgressSpinner } from "primereact/progressspinner";
import { FormInputText } from "../../../components/forms/field/form-input-text";
import { FormEditor } from "../../../components/forms/field/form-editor";
import { PublisherSelector } from "../../publisher/components/publisher-selector";
import { LinksField } from "../../../components/forms/links-field";
import { SaveButton, useFormChanges, useFormDialog } from '@components/forms/form-dialog';
import { saveErrorMessage } from '@components/forms/form-dialog-utils';

interface FormProps<T> {
    pubseries: T | null,
    onSubmitCallback: ((status: boolean, message: string) => void)
}

type FormObjectProps = {
    onSubmit: any,
    saving: boolean,
    methods: any
}

const convToForm = (pubseries: Pubseries): PubseriesFormData => ({
    id: pubseries.id,
    name: pubseries.name,
    description: pubseries.description || '',
    image_attr: pubseries.image_attr,
    image_src: pubseries.image_src,
    important: pubseries.important,
    publisher: pubseries.publisher,
    links: (pubseries.links && pubseries.links.length > 0) ? pubseries.links : [{ link: '', description: '' }]
})

const defaultValues: PubseriesFormData = {
    id: null,
    name: '',
    description: '',
    image_attr: '',
    image_src: '',
    important: 0,
    publisher: null,
    links: [{ link: '', description: '' }]
}

export const PubseriesForm = (props: FormProps<Pubseries>) => {
    const user = useMemo(() => { return getCurrenUser() }, []);
    const formData = props.pubseries ? convToForm(props.pubseries) : defaultValues;

    const navigate = useNavigate();

    const updatePubseries = (data: PubseriesFormData) => {
        const saveData = { data: data };
        if (data.id !== null) {
            return putApiContent('pubseries', saveData, user);
        } else {
            return postApiContent('pubseries', saveData, user);
        }
    }

    // in a FormDialog a failed save is shown there and the dialog stays open (forms.md step 1)

    const dialog = useFormDialog();

    const { mutate, isPending } = useMutation({

        onMutate: () => dialog?.clearError(),
        mutationFn: (data: PubseriesFormData) => updatePubseries(data),
        onSuccess: (data: HttpStatusResponse, variables) => {
            props.onSubmitCallback(true, "");
            if (variables.id === null) {
                navigate('/pubseries/' + data.response, { replace: false })
            } else if (data.status === 200) {
            } else {
                console.log(data.response);
                if (JSON.parse(data.response).data["msg"] !== undefined) {
                    const errMsg = JSON.parse(data.response).data["msg"];
                    console.log(errMsg);
                } else {
                    console.log("Failed to save pubseries data")
                }
            }
        },
        // before forms.md step 1 a failed save went unnoticed
        onError: (error: any) => {
            if (dialog) dialog.fail(saveErrorMessage(error));
            else props.onSubmitCallback(false, saveErrorMessage(error));
        }
    })

    const methods = useForm<PubseriesFormData>({ defaultValues: formData });

    useFormChanges(methods);

    return <>
        {formData ? (
            <FormObject
                onSubmit={mutate}
                saving={isPending}
                methods={methods}
            />
        ) :
            <ProgressSpinner />}
    </>
}

const FormObject = ({ onSubmit, saving, methods }: FormObjectProps) => {
    

    const required_rule: RegisterOptions = { required: "Pakollinen kenttä" };
    const editor_style: React.CSSProperties = { height: '320px' };

    return (
        <div className="card mt-3">
            <FormProvider {...methods}>
                <form onSubmit={methods.handleSubmit(onSubmit)}>
                    <div className="formgrid grid">
                        <div className="field col-12">
                            <FormInputText
                                name="name"
                                methods={methods}
                                label="Nimi"
                                autoFocus
                                rules={required_rule}
                                labelClass='required-field'
                            />
                        </div>
                        <div className="field col-12">
                            <PublisherSelector
                                name="publisher"
                                methods={methods}
                                labelClass='required-field'
                            />
                        </div>
                        <div className="field col-12">
                            <LinksField
                                id={"links"}
                                disabled={false}
                                linkType="pubseries"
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
                        <SaveButton saving={saving} adds={!methods.getValues("id") ? "sarja" : undefined} />

                    </div>
                </form>
            </FormProvider>

        </div>
    )
}