import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { useForm, FormProvider, RegisterOptions } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ProgressBar } from 'primereact/progressbar';

import { getApiContent, postApiContent, putApiContent } from '../../../services/user-service';
import { getCurrenUser } from '../../../services/auth-service';
import { WorkFormData, WorkType } from '../types';
import { isDisabled } from '../../../components/forms/forms';
import { ContributorField } from '../../../components/forms/contributor-field';
import { LinksField } from '../../../components/forms/links-field';
import { HttpStatusResponse } from "../../../services/user-service"
import { FormInputText } from '../../../components/forms/field/form-input-text';
import { FormInputNumber } from '../../../components/forms/field/form-input-number';
import { FormChoiceChips } from '../../../components/forms/field/form-choice-chips';
import { FormSection } from '../../../components/forms/form-field';
import { FormAutoComplete } from '../../../components/forms/field/form-auto-complete';
import { FormEditor } from '../../../components/forms/field/form-editor';
import { getWorkFormData } from '@api/work/get-workform-data';
import { FormTagAutoComplete } from '@components/forms/field/form-tag-auto-complete';
import { SaveButton, useFormChanges, useFormDialog } from '@components/forms/form-dialog';
import { saveErrorMessage } from '@components/forms/form-dialog-utils';

interface FormProps {
  workId: string | null,
  onSubmitCallback: ((status: boolean, message: string) => void),
  /** When false, the form does not self-navigate to the created work. On a
   * successful create the new work id is passed as the callback `message` so
   * the caller can navigate itself (used by the admin menu, which must unmount
   * its dialog before navigating to avoid a portal removeChild crash). */
  navigateOnSuccess?: boolean,
}
type FormObjectProps = {
  onSubmit: any;
  data: WorkFormData;
  types: WorkType[];
  saving: boolean;
}


export const WorkForm = (props: FormProps) => {
  const user = useMemo(() => { return getCurrenUser() }, []);
  const [types, setTypes] = useState<WorkType[]>([]);

  //console.log(props.work);

  const navigate = useNavigate();

  const queryClient = useQueryClient()

  useEffect(() => {
    async function getTypes() {
      const url = "worktypes";
      const response = await getApiContent(url, user);
      setTypes(response.data);
    }
    getTypes();
  }, [user])

  // const formData = props.data ? convToForm(props.data) : defaultValues;

  const { isLoading, data: queryData } = useQuery({
    queryKey: ['work', props.workId, "form"],
    queryFn: () => getWorkFormData(props.workId, user)
  })

  // Fill in the type list without mutating React Query's cached object.
  // Memoized: FormObject resets the form whenever data changes identity.
  const data = useMemo(
    () => queryData && queryData.types === null && types ? { ...queryData, types } : queryData,
    [queryData, types]);

  const updateWork = (data: WorkFormData) => {
    let retval = null;
    const saveData = { data: data };
    if (data.id != null) {
      retval = putApiContent('works', saveData, user);
    } else {
      retval = postApiContent('works', saveData, user)
    }
    return retval;
  }

  // in a FormDialog a failed save is shown there and the dialog stays open (forms.md step 1)
  const dialog = useFormDialog();
  const { mutate, isPending } = useMutation({
    mutationFn: (values: WorkFormData) => updateWork(values),
    onMutate: () => dialog?.clearError(),
    onSuccess: (data: HttpStatusResponse, variables) => {
      queryClient.invalidateQueries({ queryKey: ['work', props.workId] });
      props.onSubmitCallback(true, variables.id === null ? String(data.response) : "");
      if (variables.id === null) {
        if (props.navigateOnSuccess !== false) {
          navigate('/works/' + data.response, { replace: false })
        }
      } else if (data.status === 200) {

      } else {
        console.log(data.response);
        if (JSON.parse(data.response).data["msg"] !== undefined) {
          const errMsg = JSON.parse(data.response).data["msg"];
          console.log(errMsg);
        } else {
        }
      }
    },
    onError: (error: any) => {
      if (dialog) dialog.fail(saveErrorMessage(error));
      else props.onSubmitCallback(false, saveErrorMessage(error));
    }
  })

  if (isLoading || (data?.id === null && props.workId !== null)) {
    return <div>loading...</div>
  }

  return (
    <>
      {data ? (
        <FormObject
          onSubmit={mutate}
          data={data}
          types={types}
          saving={isPending}
        />
      )
        :
        <ProgressBar />
      }
    </>
  )
}

const FormObject = ({ onSubmit, data, types, saving }: FormObjectProps) => {
  const user = useMemo(() => { return getCurrenUser() }, []);
  const [genres, setGenres] = useState([]);
  const [filteredLanguages, setFilteredLanguages] = useState([]);
  const [filteredTags, setFilteredTags] = useState([]);
  const [filteredBookseries, setFilteredBookseries] = useState([]);
  const disabled = isDisabled(user, false);

  const methods = useForm<WorkFormData>({ defaultValues: data });
  const { reset } = methods;
  useFormChanges(methods);

  useEffect(() => {
    reset(data);
  }, [data, reset]);

  useEffect(() => {
    async function getGenres() {
      const url = "genres";
      const response = await getApiContent(url, user);
      setGenres(response.data);
    }
    getGenres();
  }, [user])

  async function filterLanguages(event: any) {
    const url = "filter/languages/" + event.query;
    const response = await getApiContent(url, user);
    setFilteredLanguages(response.data);
    console.log(response.data);
  }

  async function filterTags(event: any) {
    const url = "filter/tags/" + event.query;
    const response = await getApiContent(url, user);
    setFilteredTags(response.data);
  }

  

  async function filterBookseries(event: any) {
    const url = "filter/bookseries/" + event.query;
    const response = await getApiContent(url, user);
    setFilteredBookseries(response.data);
  }

  const required_rule: RegisterOptions = { required: "Pakollinen kenttä" };
  const editor_style: React.CSSProperties = { height: '320px' };

  const addNewTag = (data: any) => {
    console.log(data);
  }

  return (
    <div className="card mt-3">
      <FormProvider {...methods}>
        <form onSubmit={
          methods.handleSubmit(
            (values) => onSubmit(values, { onSuccess: () => methods.reset() }))}>
          {/* sections in the order an admin fills them in (forms.md 2, step 3) */}
          <FormSection id="work-basic" title="Perustiedot">
            <div className="formgrid grid">
              <div className="field col-12 md:col-8">
                <FormInputText name="title" methods={methods} label="Nimeke" rules={required_rule} autoFocus disabled={disabled} />
              </div>
              <div className="field col-12 md:col-4">
                <FormInputNumber name="pubyear" methods={methods} label="Julkaisuvuosi" rules={required_rule} disabled={disabled}
                  hint="Alkuteoksen vuosi" />
              </div>
              <div className="field col-12">
                <FormInputText name="subtitle" methods={methods} label="Alaotsikko" disabled={disabled} />
              </div>
              <div className="field col-12 md:col-8">
                <FormInputText name="orig_title" methods={methods} label="Alkuperäinen nimeke" disabled={disabled}
                  hint="Voi olla tyhjä kotimaisilla teoksilla" />
              </div>
              <div className="field col-12 md:col-4">
                <FormAutoComplete name="language" methods={methods} label="Kieli" completeMethod={filterLanguages}
                  suggestions={filteredLanguages} hint="Alkuteoksen kieli" />
              </div>
              <div className="field col-12">
                <FormChoiceChips name="work_type" methods={methods} label="Tyyppi" options={types} rules={required_rule} disabled={disabled} />
              </div>
              <div className="field col-12">
                <FormInputText name="misc" methods={methods} label="Muuta" disabled={disabled} hint="Huomautus, joka näkyy teoksen sivulla" />
              </div>
            </div>
          </FormSection>
          <FormSection id="work-series" title="Kirjasarja">
            <div className="formgrid grid">
              <div className="field col-12 md:col-8">
                <FormAutoComplete name="bookseries" methods={methods} label="Sarja" completeMethod={filterBookseries}
                  suggestions={filteredBookseries} forceSelection={false} />
              </div>
              <div className="field col-6 md:col-2">
                <FormInputText name="bookseriesnum" methods={methods} label="Numero" disabled={disabled} />
              </div>
              <div className="field col-6 md:col-2">
                <FormInputNumber name="bookseriesorder" methods={methods} label="Järjestys" disabled={disabled} />
              </div>
            </div>
            <p className="form-section-hint">Numero kuten kirjassa (esim. 8 tai 1A). Järjestys vain, jos lukujärjestys poikkeaa numerosta; muuten tyhjä.</p>
          </FormSection>
          <FormSection id="work-people" title="Tekijät">
            <ContributorField id={"contributions"} disabled={disabled} contributionTarget='work' hideLabel />
          </FormSection>
          <FormSection id="work-class" title="Luokittelu">
            <div className="formgrid grid">
              <div className="field col-12">
                <FormChoiceChips name="genres" methods={methods} label="Genret" options={genres} multiple disabled={disabled} />
              </div>
              <div className="field col-12">
                <FormTagAutoComplete name="tags" methods={methods} label="Asiasanat" completeMethod={filterTags} suggestions={filteredTags}
                  forceSelection={false} tagFunction={addNewTag} multiple placeholder='Lisää asiasana…' disabled={disabled} />
              </div>
            </div>
          </FormSection>
          <FormSection id="work-description" title="Kuvaus">
            <FormEditor name="description" label="Kuvaus" hideLabel methods={methods} style={editor_style} disabled={disabled} />
            <div className="formgrid grid mt-3">
              <div className="field col-12">
                <FormInputText name="descr_attr" methods={methods} label="Kuvauksen lähde" disabled={disabled} />
              </div>
            </div>
          </FormSection>
          <FormSection id="work-links" title="Linkit">
            <LinksField id={"links"} disabled={disabled} linkType="work" hideLabel />
          </FormSection>
          <SaveButton saving={saving} disabled={disabled} adds={!data.id ? "teos" : undefined} />
        </form>
      </FormProvider>
    </div>
  )
}