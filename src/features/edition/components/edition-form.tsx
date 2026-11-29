import React, { useEffect, useMemo, useState } from 'react';

import { useForm, FieldValues, FormProvider, UseFormReturn, useWatch } from 'react-hook-form';
import { Button } from 'primereact/button';
import { SaveButton, useFormChanges, useFormDialog } from '@components/forms/form-dialog';
import { saveErrorMessage } from '@components/forms/form-dialog-utils';
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getCurrenUser } from '../../../services/auth-service';
import { Edition } from '../types';
import { ContributorField, emptyContributor } from '../../../components/forms/contributor-field';
import { EditionFormData } from '../types';
import { putApiContent, postApiContent, getApiContent, HttpStatusResponse } from '../../../services/user-service';
import { isDisabled } from '../../../components/forms/forms';
import { Binding } from '../../../types/binding';
import { Work } from '../../work/types';
import { Contribution } from '../../../types/contribution';
import { FormInputText } from '../../../components/forms/field/form-input-text';
import { ProgressBar } from 'primereact/progressbar';
import { FormAutoComplete } from '../../../components/forms/field/form-auto-complete';
import { FormInputNumber } from '../../../components/forms/field/form-input-number';
import { FormChoiceChips } from '../../../components/forms/field/form-choice-chips';
import { FormField, FormSection } from '../../../components/forms/form-field';
import { safeHtml } from '@utils/safe-html';
import { FormCheckbox } from '../../../components/forms/field/form-checkbox';
import { getEdition } from '@api/edition/get-edition';

interface EditionFormProps {
  //edition: Edition | null;
  editionid: number | null;
  work: Work;
  onSubmitCallback: ((status: boolean, message: string) => void);
}

interface FormObjectProps {
  onSubmit: any,
  saving: boolean,
  data: Edition | null | undefined,
  work: Work,
  bindings: Binding[],
  disabled: boolean
}

export const EditionForm = (props: EditionFormProps) => {
  const user = useMemo(() => { return getCurrenUser() }, []);
  const [bindings, setBindings] = useState<Binding[]>([]);
  const [queryEnabled] = useState(true);

  

  

  const queryClient = useQueryClient()

  useEffect(() => {
    async function fetchBindings() {
      const bindings = await getApiContent('bindings', user);
      setBindings(bindings.data);
    }
    fetchBindings();
  }, [user]);

  const { isLoading, data } = useQuery({
    queryKey: ['work', props.editionid, "form"],
    queryFn: () => getEdition(props.editionid, user),
    enabled: queryEnabled
  })


  const updateEdition = (data: EditionFormData) => {
    let updatedData: FieldValues = JSON.parse(JSON.stringify(data));
    updatedData.dustcover = data.dustcover === null ? 1 : data.dustcover === false ? 2 : 3;
    updatedData.coverimage = data.coverimage === null ? 1 : data.coverimage === false ? 2 : 3;
    if (updatedData.work_id === undefined) {
      updatedData.work_id = props.work.id;
    }
    const saveData = { data: updatedData };
    if (data.id != null) {
      return putApiContent('editions', saveData, user);
    } else {
      return postApiContent('editions', saveData, user);
    }
  }

  // in a FormDialog a failed save is shown there and the dialog stays open (forms.md step 1)

  const dialog = useFormDialog();

  const { mutate, isPending } = useMutation({

      onMutate: () => dialog?.clearError(),
    mutationFn: (values: EditionFormData) => updateEdition(values),
    onSuccess: (data: HttpStatusResponse) => {
      if (data.status === 200 || data.status === 201) {
        props.onSubmitCallback(true, "");
        queryClient.invalidateQueries({ queryKey: ['work', props.editionid, "form"] });
        queryClient.invalidateQueries({ queryKey: ['work', props.work.id, "form"] });
        //console.log(data.response);
        // if (JSON.parse(data.response).data["msg"] !== undefined) {
        //   const errMsg = JSON.parse(data.response).data["msg"];
        //   console.log(errMsg);
        // } else {
        // }
      } else {
        const errMsg = saveErrorMessage(data);
        if (dialog) dialog.fail(errMsg);
        else props.onSubmitCallback(false, errMsg);

      }
    },
    onError: (error: any) => {
      if (dialog) dialog.fail(saveErrorMessage(error));
      else props.onSubmitCallback(false, saveErrorMessage(error));
    }
  })

  return (
    <>
      {(!isLoading) ?
        <FormObject onSubmit={mutate} saving={isPending}
          data={data}
          work={props.work}
          bindings={bindings}
          disabled={isDisabled(user, isLoading)} />
        :
        <ProgressBar />
      }
    </>
  )

}

// Dust jacket and cover: known yes, known no, or not known (the form's true / false / null; saved as 3 / 2 / 1).
const THREE_WAY = [{ label: "On", value: true }, { label: "Ei", value: false }, { label: "Ei tiedossa", value: null }];

/**
 * The printing's source, the original catalogue line, shown as it renders (its <b> marks the title; decided 2026-11-29), with
 * Muokkaa lähdettä for the text. An empty source opens as the text field.
 */
const SourceField = ({ methods, disabled }: { methods: UseFormReturn<EditionFormData>, disabled: boolean }) => {
  const value = useWatch({ control: methods.control, name: "imported_string" });
  const [editing, setEditing] = useState(false);
  if (editing || !value) {
    return <FormInputText name="imported_string" label="Lähde" methods={methods} disabled={disabled} autoFocus={editing}
      hint="Alkuperäisen luettelon rivi; HTML-merkinnät näkyvät muotoiluna, esim. <b>nimi</b> lihavoituna." />;
  }
  return (
    <FormField id="imported_string-view" label="Lähde" group hint="Alkuperäisen luettelon rivi, sellaisena kuin se näkyy.">
      <div className="form-source" dangerouslySetInnerHTML={safeHtml(value)} />
      <Button type="button" text label="Muokkaa lähdettä" icon="pi pi-pencil" className="form-source-edit" onClick={() => setEditing(true)}
        disabled={disabled} />
    </FormField>
  );
};

const FormObject = ({ onSubmit, saving, data, work, disabled, bindings }: FormObjectProps) => {
  const user = useMemo(() => { return getCurrenUser() }, []);
  const [filteredPublishers, setFilteredPublishers] = useState<any>([]);
  const [filteredPubseries, setFilteredPubseries] = useState<any>([]);
  const required_rule = { required: "Pakollinen kenttä" };
  async function filterPublishers(event: any) {

    const url = "filter/publishers/" + event.query;
    const response = await getApiContent(url, user);
    setFilteredPublishers(response.data);
  }

  async function filterPubseries(event: any) {
    const url = "filter/pubseries/" + event.query;
    const response = await getApiContent(url, user);
    setFilteredPubseries(response.data);
  }

  let contributors: Contribution[] = [];
  if (data) {
    contributors = data.contributions.filter((contribution: Contribution,
      index: number, arr: Contribution[]) => arr.indexOf(contribution) === index);
  }
  if (contributors.length === 0) {
    contributors = [emptyContributor];
  }

  const convToFormData = (data: Edition): EditionFormData => {
    return {
      id: data.id,
      title: data.title,
      subtitle: data.subtitle ? data.subtitle : "",
      editionnum: Number(data.editionnum) ? Number(data.editionnum) : null,
      version: data.version ? data.version : null,
      pubyear: Number(data.pubyear),
      pages: data.pages ? data.pages : null,
      size: data.size ? data.size : null,
      misc: data.misc ? data.misc : "",
      imported_string: data.imported_string,
      isbn: data.isbn ?
        typeof (data.isbn) === 'string' ? data.isbn :
          (data.isbn[0].isbn ? data.isbn[0].isbn : "")
        : "",  // ISBN can be null, a string or an ISBN object
      printedin: data.printedin ? data.printedin : "",
      coll_info: data.coll_info ? data.coll_info : "",
      dustcover: data.dustcover === null || data.dustcover === 1 ? null : data.dustcover === 2 ? false : true,
      publisher: data.publisher,
      pubseries: data.pubseries,
      pubseriesnum: data.pubseriesnum,
      contributors: contributors,
      format: data.format,
      binding: data.binding,
      coverimage: data.coverimage === null || data.coverimage === 1 ? null : data.coverimage === 2 ? false : true,
      verified: data.verified,
    }
  }

  const defaultValues: EditionFormData = {
    id: null,
    title: work.title,
    subtitle: work.subtitle ? work.subtitle : "",
    editionnum: null,
    version: null,
    pubyear: work.pubyear,
    pages: null,
    size: null,
    misc: "",
    imported_string: "",
    isbn: "",
    printedin: "",
    coll_info: "",
    dustcover: null,
    publisher: null,
    pubseries: null,
    pubseriesnum: null,
    contributors: [emptyContributor],
    format: null,
    binding: bindings[0],
    coverimage: null,
    verified: false,
  }

  const formData = data ? convToFormData(data) : defaultValues;
  const methods = useForm<EditionFormData>({ defaultValues: formData });
  useFormChanges(methods);
  

  return (
    <div className='card mt-3'>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          {/* sections in the order an admin fills them in (forms.md 2, step 3) */}
          <FormSection id="edition-basic" title="Painos">
            <div className="formgrid grid">
              <div className="field col-12 md:col-8">
                <FormInputText name="title" methods={methods} label="Nimi" rules={required_rule} autoFocus disabled={disabled} />
              </div>
              <div className="field col-12 md:col-4">
                <FormInputNumber name="pubyear" methods={methods} label="Vuosi" rules={required_rule} disabled={disabled} />
              </div>
              <div className="field col-12">
                <FormInputText name="subtitle" methods={methods} label="Alaotsikko" disabled={disabled} />
              </div>
              <div className="field col-6 md:col-4">
                <FormInputNumber name="version" label="Laitos" methods={methods} disabled={disabled}
                  hint="Uusi laitos, kun sisältö muuttuu (esim. uusi käännös)" />
              </div>
              <div className="field col-6 md:col-4">
                <FormInputNumber name="editionnum" label="Painos" methods={methods} disabled={disabled} />
              </div>
              <div className="field col-12 md:col-4">
                <FormInputText name="printedin" methods={methods} label="Painopaikka" disabled={disabled} />
              </div>
              <div className="field col-12 md:col-6">
                <FormInputText name="isbn" label="ISBN" methods={methods} disabled={disabled} />
              </div>
            </div>
          </FormSection>
          <FormSection id="edition-publisher" title="Kustantaja ja sarja">
            <div className="formgrid grid">
              <div className="field col-12">
                <FormAutoComplete name="publisher" methods={methods} label="Kustantaja" completeMethod={filterPublishers}
                  suggestions={filteredPublishers} disabled={disabled} />
              </div>
              <div className="field col-12 md:col-8">
                <FormAutoComplete name="pubseries" methods={methods} label="Kustantajan sarja" completeMethod={filterPubseries}
                  suggestions={filteredPubseries} forceSelection={false} disabled={disabled} />
              </div>
              <div className="field col-12 md:col-4">
                <FormInputNumber name="pubseriesnum" label="Numero sarjassa" methods={methods} disabled={disabled} />
              </div>
            </div>
          </FormSection>
          <FormSection id="edition-people" title="Tekijät">
            <ContributorField id={"contributors"} disabled={disabled} contributionTarget='edition' hideLabel />
          </FormSection>
          <FormSection id="edition-object" title="Kirja esineenä">
            <div className="formgrid grid">
              <div className="field col-6 md:col-3">
                <FormInputNumber name="pages" label="Sivuja" methods={methods} rules={{ min: 0 }} disabled={disabled} />
              </div>
              <div className="field col-6 md:col-3">
                <FormInputNumber name="size" label="Korkeus" methods={methods} rules={{ min: 0 }} disabled={disabled} hint="senttimetreinä" />
              </div>
              <div className="field col-12 md:col-6">
                <FormChoiceChips name="binding" label="Sidonta" options={bindings} methods={methods} disabled={disabled} allowEmpty={false} />
              </div>
              <div className="field col-12 md:col-6">
                <FormChoiceChips name="dustcover" label="Kansipaperi" options={THREE_WAY} optionLabel="label" optionValue="value"
                  methods={methods} disabled={disabled} allowEmpty={false} />
              </div>
              <div className="field col-12 md:col-6">
                <FormChoiceChips name="coverimage" label="Ylivetokannet" options={THREE_WAY} optionLabel="label" optionValue="value"
                  methods={methods} disabled={disabled} allowEmpty={false} />
              </div>
            </div>
          </FormSection>
          <FormSection id="edition-source" title="Lähde ja tila">
            <div className="formgrid grid">
              <div className="field col-12">
                <SourceField methods={methods} disabled={disabled} />
              </div>
              <div className="field col-12">
                <FormInputText name="misc" label="Muuta" methods={methods} disabled={disabled} />
              </div>
              <div className="field col-12">
                <FormCheckbox name="verified" methods={methods} label="Tarkastettu kirjasta" disabled={disabled} checked={false} />
              </div>
            </div>
          </FormSection>
          <SaveButton saving={saving} disabled={disabled} adds={!data?.id ? "painos" : undefined} />
        </form>
      </FormProvider>
    </div>
  )
}