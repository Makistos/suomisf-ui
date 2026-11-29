import { getIssue } from "@api/issue/get-issue"
import { saveIssue } from "@api/issue/save-issue"
import { replyMessage } from "@components/forms/reply-message"
import { getCurrenUser } from "@services/auth-service"
import { HttpStatusResponse } from "@services/user-service"
import { useMutation, useQuery } from "@tanstack/react-query"
import { ProgressSpinner } from "primereact/progressspinner"
import { useEffect, useMemo, useState } from "react"
import { FormProvider, RegisterOptions, useForm } from "react-hook-form"
import { Issue, IssueFormData } from "../types"
import { FormInputNumber } from "@components/forms/field/form-input-number"
import { FormInputText } from "@components/forms/field/form-input-text"
import { FormEditor } from "@components/forms/field/form-editor"
import { FormDropdown } from "@components/forms/field/form-dropdown"
import { ContributorField, emptyContributor } from "@components/forms/contributor-field"
import { SaveButton, useFormChanges, useFormDialog } from '@components/forms/form-dialog';
import { saveErrorMessage } from '@components/forms/form-dialog-utils';
import { getPublicationSizes } from "@api/issue/get-publication-sizes"
import { PublicationSize } from "@features/issue"

interface IssueFormProps {
    issueid: string | null,
    magazineid: number,
    onSubmitCallback: ((status: boolean, message: string) => void)
}

interface FormObjectProps {
    onSubmit: any,
    saving: boolean,
    sizes: PublicationSize[],
    data: IssueFormData
}

export const IssueForm = (props: IssueFormProps) => {
    const user = useMemo(() => getCurrenUser(), []);
    const [queryEnabled] = useState(true);
    const [sizes, setSizes] = useState<PublicationSize[]>([]);

    const convToForm = (issue: Issue | null): IssueFormData => {
        let contributors = issue?.contributors ?? [];
        if (contributors.length === 0) {
            contributors = [emptyContributor];
        }

        return {
            id: issue?.id ?? null,
            type: issue?.type ?? 1,
            number: issue?.number ?? 0,
            number_extra: issue?.number_extra ?? "",
            count: issue?.count ?? 0,
            year: issue?.year ?? 0,
            cover_number: issue?.cover_number ?? "",
            publisher_id: issue?.publisher_id ?? null,
            pages: issue?.pages ?? 0,
            size: issue?.size ?? null,
            link: issue?.link ?? "",
            notes: issue?.notes ?? "",
            title: issue?.title ?? "",
            contributors: contributors,
            magazine_id: issue?.magazine_id ?? props.magazineid
        }
    }



    useEffect(() => {
        async function getSizes() {
            const response = await getPublicationSizes(user);
            setSizes(response);
        }
        getSizes();
    }, [user])

    const fetchIssue = async (id: string | null) => {
        if (id === null) {
            return convToForm(null);
        }
        const issue = await getIssue(id, user);
        return convToForm(issue);
    }

    const { isLoading, data } = useQuery({
        queryKey: ['magazine', props.issueid, "form"],
        queryFn: () => fetchIssue(props.issueid),
        enabled: queryEnabled
    })

    // in a FormDialog a failed save is shown there and the dialog stays open (forms.md step 1)

    const dialog = useFormDialog();

    const { mutate, isPending } = useMutation({

        onMutate: () => dialog?.clearError(),
        mutationFn: (values: IssueFormData) => saveIssue(values, user),
        onSuccess: (retval: HttpStatusResponse, variables) => {
            props.onSubmitCallback(true, "");
            if (variables.id === null) {
            } else if (retval.status === 200 || retval.status === 201) {
                props.onSubmitCallback(true, "");
            } else {
                console.log(retval.response);
                if (JSON.parse(retval.response).data["msg"] !== undefined) {
                    const errMsg = JSON.parse(retval.response).data["msg"];
                    console.log(errMsg);
                } else {
                    console.log("Failed to save issue data")
                }
                props.onSubmitCallback(false, replyMessage(data));
            }
        },
        onError: (error: any) => {
            if (dialog) dialog.fail(saveErrorMessage(error));
            else props.onSubmitCallback(false, saveErrorMessage(error));
        }
    })

    return (
        <>
            {(!data || data === undefined || isLoading) ?
                <ProgressSpinner />
                :
                <FormObject
                    onSubmit={mutate}
                    saving={isPending}
                    sizes={sizes}
                    data={data}
                />
            }
        </>
    )
}

const FormObject = ({ onSubmit, saving, data, sizes }: FormObjectProps) => {
    
    const editor_style: React.CSSProperties = { height: '320px' };

    const methods = useForm<IssueFormData>({ defaultValues: data });

    useFormChanges(methods);

    const required_rule: RegisterOptions = { required: "Pakollinen kenttä" };

    return (
        <div className="card mt-3">
            <FormProvider {...methods}>
                <form onSubmit={methods.handleSubmit(
                    (values) => onSubmit(values, { onSuccess: () => methods.reset() }))}>
                    <div className="formgrid grid">
                        <div className="field col-12">
                            <FormInputText
                                name="title"
                                methods={methods}
                                label="Otsikko"
                            />
                        </div>
                        <div className="field col-6 md:col-3">
                            <FormInputNumber
                                name="number"
                                methods={methods}
                                label="Numero"
                                rules={required_rule}
                                autoFocus
                                labelClass="required-field"
                            />
                        </div>
                        <div className="field col-6 md:col-3">
                            <FormInputText
                                name="number_extra"
                                methods={methods}
                                label="Numeron tarkenne"
                            />
                        </div>
                        <div className="field col-6 md:col-3">
                            <FormInputText
                                name="cover_number"
                                methods={methods}
                                label="Numero kannessa"
                                rules={required_rule}
                                labelClass="required-field"
                            />
                        </div>
                        <div className="field col-6 md:col-3">
                            <FormInputNumber
                                name="count"
                                methods={methods}
                                label="Juokseva numero"
                                rules={required_rule}
                                labelClass="required-field"
                            />
                        </div>
                        <div className="field col-6 md:col-3">
                            <FormInputNumber
                                name="year"
                                methods={methods}
                                label="Vuosi"
                                rules={required_rule}
                                labelClass="required-field"
                            />
                        </div>
                        <div className="field col-12">
                            <ContributorField
                                id="contributors"
                                disabled={false}
                                contributionTarget="issue"
                            />
                        </div>
                        <div className="field col-6 md:col-3">
                            <FormInputNumber
                                name="pages"
                                methods={methods}
                                label="Sivuja"
                            />
                        </div>
                        <div className="field col-12 md:col-6">
                            <FormDropdown
                                name="size"
                                methods={methods}
                                label="Koko"
                                options={sizes}
                            />
                        </div>
                        <div className="field col-12">
                            <FormInputText
                                name="link"
                                methods={methods}
                                label="Linkki"
                            />
                        </div>
                        <div className="field col-12">
                            <FormEditor
                              label="Kommentit"
                                name="notes"
                                methods={methods}
                                style={editor_style}
                                disabled={false}
                            />
                        </div>
                        <FormInputNumber
                            type="hidden"
                            name="magazine_id"
                            methods={methods}
                        />
                        <SaveButton saving={saving} adds={!data.id ? "numero" : undefined} />
                    </div>
                </form>
            </FormProvider>
        </div >
    )
}
