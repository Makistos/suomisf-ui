/**
 * Control that allows user to pick shorts for an edition or work.
 *
 * Contains a control for picking author and a when selected, fills another
 * with shorts written by that author.
 *
 * Main control shows the shorts for the selected edition or work. This list
 * can be edited by adding or removing items and by reordering them.
 */
import { useEffect, useMemo, useState } from "react";

import { AutoComplete } from "primereact/autocomplete";
import { OrderList } from "primereact/orderlist"
import { Dropdown } from "primereact/dropdown";
import { DialogChanges, FormDialog, SaveButton, useFormDialog } from "@components/forms/form-dialog";
import { saveErrorMessage } from "@components/forms/form-dialog-utils";
import { FormField, FormTitle } from "@components/forms/form-field";
import { Button } from "primereact/button";
import { useQueryClient } from "@tanstack/react-query";

import { getCurrenUser } from "@services/auth-service";
import { Person } from "@features/person";
import { Short } from "../types";
import { getApiContent, putApiContent } from "@services/user-service";
import { ShortsForm } from "./shorts-form";
import { saveIssueShorts } from "@api/issue/save-issue-shorts";
import { getIssueShorts } from "@api/issue/get-issue-shorts";
import { removeDuplicateContributions } from "@utils/remove-duplicate-contributions";

type PickerProps = {
  id: string,
  onClose: () => void,
}

export const EditionShortsPicker = ({ id, onClose }: PickerProps) => {
  const user = useMemo(() => getCurrenUser(), []);
  const [shorts, setShorts] = useState<Short[]>([]);

  useEffect(() => {
    const getEditionShorts = async () => {
      const response = await getApiContent('editions/' + id.toString() + '/shorts', user);
      setShorts(response.data);
    }
    if (id) {
      getEditionShorts();
    }
  }, [user, id])

  const saveShortsToEdition = async (shorts: Short[]): Promise<number> => {
    // a failure is thrown to ShortsPicker, which shows it in the dialog
    const response = await putApiContent(`editions/${id}/shorts`, shorts.map(short => short.id), user);
    onClose();
    return response.status || 200;
  }

  return (
    <>
      <ShortsPicker source={shorts}
        saveCallback={saveShortsToEdition}
      />
    </>
  )
}

export const WorkShortsPicker = ({ id, onClose }: PickerProps) => {
  const user = useMemo(() => getCurrenUser(), []);
  const [shorts, setShorts] = useState<Short[]>([]);
  const isDirty = false;
  const queryClient = useQueryClient();

  useEffect(() => {
    const getWorkShorts = async () => {
      const response = await getApiContent('works/shorts/' + id.toString(), user);
      setShorts(response.data);
    }
    if (id && !isDirty) {
      getWorkShorts();
    }
  }, [user, id])

  const saveShortsToWork = async (shorts: Short[]): Promise<number> => {
    // a failure is thrown to ShortsPicker, which shows it in the dialog
    const response = await putApiContent('works/shorts', { work_id: id, shorts: shorts.map(short => short.id) }, user);
    queryClient.invalidateQueries({ queryKey: ['work', id] });
    onClose();
    return response.status || 200;
  }

  return (
    <>
      <ShortsPicker source={shorts}
        saveCallback={saveShortsToWork}
      />
    </>
  )
}

export const IssueShortsPicker = ({ id, onClose }: PickerProps) => {
  const user = useMemo(() => getCurrenUser(), []);
  const [shorts, setShorts] = useState<Short[]>([]);

  useEffect(() => {
    const getShorts = async () => {
      const response = await getIssueShorts(id, user);
      setShorts(response);
    }
    if (id) {
      getShorts();
    }
  }, [user, id])

  const saveShortsToIssue = async (shorts: Short[]): Promise<number> => {
    // a failure is thrown to ShortsPicker, which shows it in the dialog
    const response = await saveIssueShorts({ issue_id: id, shorts: shorts.map(short => short.id) }, user);
    onClose();
    return response.status;
  }

  return (
    <>
      <ShortsPicker source={shorts}
        saveCallback={saveShortsToIssue}
      />
    </>
  )
}


interface ShortsPickerProps {
  source: Short[],
  saveCallback: (shorts: Short[]) => number | Promise<number>,
}

const ShortsPicker = ({ source, saveCallback }: ShortsPickerProps) => {
  const user = useMemo(() => getCurrenUser(), []);
  // Person selected in the dropdown
  //const [selectedPerson, setSelectedPerson] = useState<Person | string | null>(null);
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  // Shorts written by selected person
  const [personShorts, setPersonShorts] = useState<Short[]>([]);
  // Shorts that have been selected for this item
  const [selectedItemShorts, setSelectedItemShorts] = useState<Short[]>(source);
  // Reset the editable list when a new source arrives (adjusting state
  // during render, as React recommends, instead of in an effect).
  const [prevSource, setPrevSource] = useState(source);
  if (source !== prevSource) {
    setPrevSource(source);
    setSelectedItemShorts(source);
  }
  // Short selected in the dropdown
  const [selectedShort, setSelectedShort] = useState<Short | null>(null);
  // People matching search query
  // const [filteredPeople, filterPeople] = useFilterPeople();
  const [filteredPeople, setFilteredPeople] = useState<any>([]);

  const [, setHasChanged] = useState(false);
  const [isShortFormVisible, setIsShortFormVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const dialog = useFormDialog();
  // the list differs from the saved one: closing asks first (forms.md step 4b)
  const listChanged = () => source.map(sh => sh.id).join() !== selectedItemShorts.map(sh => sh.id).join();

  useEffect(() => {
    const getShorts = async () => {
      if (selectedPerson !== null && selectedPerson !== undefined &&
        typeof selectedPerson !== 'string') {
        const response = await getApiContent('people/' + selectedPerson.id + '/shorts', user);
        const shorts = response.data.sort((a: Short, b: Short) => a.title.localeCompare(b.title));
        setPersonShorts(shorts);
      }
    }
    getShorts();
  }, [selectedPerson, user])

  async function filterPeople(event: any) {
    const url =
      "filter/people/" + event.query;
    // console.log("Person search url:" + url);
    const response = await getApiContent(url, user);
    const p = response.data;
    setFilteredPeople(p);
    return p;
  }

  const addToSelected = () => {
    if (selectedShort === null) {
      return;
    }
    const newShorts = [...selectedItemShorts, selectedShort] as Short[];
    setSelectedItemShorts(newShorts);
    setHasChanged(true);
  }

  const removeFromSelected = (id: number) => {
    const newShorts = selectedItemShorts.filter(short => short.id !== id) as (Short[]);
    setSelectedItemShorts(newShorts);
    setHasChanged(true);
  }

  /**
   * Returns a string of authors' names for a given short.
   *
   * @param short - The short object to extract authors from.
   * @return A string of authors' names separated by commas.
   */
  const authorsString = (short: Short) => {
    const authors = new Set(
      short.contributors
        .filter(contribution => contribution.role.name === 'Kirjoittaja')
        .map(contrib => contrib.person.alt_name)
    );
    return Array.from(authors).join(', ');
  }

  const itemTemplate = (item: Short) => {
    return (
      <div className="flex">
        <div className="flex-1 flex-column">
          {authorsString(item)}
        </div>
        <div className="flex-1 flex-column">
          <b>{item.title}</b>
        </div>
        <div className="flex-1 flex-column">
          {item.orig_title && item.lang?.id !== 7 &&
            item.orig_title
          }
        </div>
        <div className="flex-1 flex-column">
          {item.pubyear}
        </div>
        <div className="flex-1 flex-column">
          <Button type="button" icon="pi pi-times" aria-label={`Poista novelli ${item.title}`} title={`Poista novelli ${item.title}`}
            onClick={() => removeFromSelected(item.id)}>
          </Button>
        </div>
      </div>
    )
  }
  const dropDownShortTemplate = (item: Short) => {
    let shortTitle = item.title;
    if (item.orig_title && item.lang?.id !== 7) {
      shortTitle += ` (${item.orig_title})`;
    }
    if (item.pubyear) {
      shortTitle += ` (${item.pubyear})`;
    }
    const uniqueContributors = removeDuplicateContributions(item.contributors);
    if (uniqueContributors.filter(c => c.role.name === 'Kääntäjä').length > 0) {
      const translatorNames = uniqueContributors
        .filter(c => c.role.name === 'Kääntäjä')
        .map(c => c.person.alt_name);

      let trs = '';
      let includedCount = 0;
      for (let i = 0; i < translatorNames.length; i++) {
        const nameToAdd = i === 0 ? translatorNames[i] : `, ${translatorNames[i]}`;
        if (trs.length + nameToAdd.length <= 40) {
          trs += nameToAdd;
          includedCount++;
        } else {
          break;
        }
      }

      if (includedCount < translatorNames.length) {
        trs += ' jne';
      }

      shortTitle += `[${trs}]`;
    }
    return <div>{shortTitle}</div>;
  }

  const clearPerson = () => {
    setSelectedPerson(null);
    setPersonShorts([]);
  }

  const personTemplate = (item: Person) => {
    return (
      <div className="flex align-items-stretch">
        <div className="flex justify-content-center">
          <b>{item.name}</b>
        </div>
        <div className="flex justify-content-center">
          {item.nationality && <i>{item.nationality.name}</i>}
        </div>
        <div className="flex justify-content-center">
          ({item.dob} - {item.dod})
        </div>
        <div className="flex justify-content-center">
          {item.storycount}
        </div>
      </div>
    )
  }

  const onShortDialogShow = () => {

  }

  const onShortDialogHide = () => {
    setIsShortFormVisible(false);
  }

  const onNewShort = async (id: string, visible: boolean) => {
    const response: Short = await getApiContent('shorts/' + id, user).then(response =>
      response.data)
    // a new list, so the list shows it (adding to the same array didn't always re-render)
    setSelectedItemShorts(current => [...current, response]);
    setHasChanged(true);
    setIsShortFormVisible(visible);
  }

  // one click one save; a failure stays in the dialog with the list as it was (forms.md step 4b)
  const onSave = async (shorts: Short[]) => {
    setSaving(true);
    dialog?.clearError();
    try {
      await saveCallback(shorts);
    } catch (error) {
      if (dialog) dialog.fail(saveErrorMessage(error));
      else console.error('Failed to save shorts:', error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card mt-3">
      <DialogChanges changes={() => (listChanged() ? ['shorts'] : [])} />
      <FormDialog maximizable blockScroll
        header={<FormTitle action="Uusi novelli" />}
        onShow={() => onShortDialogShow()}
        onHide={() => onShortDialogHide()}
        visible={isShortFormVisible}
      >
        <ShortsForm short={null}
          onSubmitCallback={onNewShort}
          onClose={() => setIsShortFormVisible(false)}
        />
      </FormDialog>
      <div className="grid">
        <div className="flex flex-stretch field col-12 align-items-center justify-content-center">
          <div className="grid col-10 align-items-center justify-content-center">
            <FormField id="picker-person" label="Henkilö" className="mr-3">
              <AutoComplete
                inputId="picker-person"
                field="name"
                delay={500}
                minLength={2}
                name="people"
                //value={filter}
                value={selectedPerson?.name}
                suggestions={filteredPeople}
                completeMethod={filterPeople}
                //onChange={(e) => setFilter(e.value.name)}
                onSelect={(e) => setSelectedPerson(e.value)}
                onClear={() => clearPerson()}
                itemTemplate={personTemplate}
              />
            </FormField>
            <FormField id="picker-shorts" label="Novelli" className="mr-3">
              <Dropdown
                inputId="picker-shorts"
                name="shorts"
                options={personShorts}
                value={selectedShort}
                onChange={(e) => setSelectedShort(e.value)}
                optionLabel="title"
                itemTemplate={dropDownShortTemplate}
                filter
                className="w-20rem"
                placeholder="Valitse henkilön novelli"
              />
            </FormField>
            <span className="align-self-end">
              <Button onClick={addToSelected} disabled={selectedShort === null}>
                Lisää
              </Button>
            </span>
          </div>
          <div className="grid col-2 align-items-center justify-content-end">
            <Button onClick={() => setIsShortFormVisible(true)}>
              Uusi
            </Button>
          </div>
        </div>
        <div className="field col-12">
          {selectedItemShorts &&
            <OrderList dataKey="id" value={selectedItemShorts}
              onChange={(e) => setSelectedItemShorts(e.value)}
              itemTemplate={itemTemplate}
              dragdrop
            />
          }
        </div>
        <div className="field col-12">
          <SaveButton saving={saving} onClick={() => onSave(selectedItemShorts)} />
        </div>
      </div>
    </div>
  )
}
