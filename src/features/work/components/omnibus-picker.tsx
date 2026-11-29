/**
 * Control that allows user to pick works for an omnibus.
 *
 * Contains a control for picking author and when selected, fills another
 * with works written by that author.
 *
 * Main control shows the works for the selected omnibus. This list
 * can be edited by adding or removing items and by reordering them.
 */
import { useEffect, useMemo, useState } from "react";

import { AutoComplete } from "primereact/autocomplete";
import { OrderList } from "primereact/orderlist";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { useQueryClient } from "@tanstack/react-query";
import { DialogChanges, SaveButton, useFormDialog } from "@components/forms/form-dialog";
import { saveErrorMessage } from "@components/forms/form-dialog-utils";
import { FormField } from "@components/forms/form-field";

import { getCurrenUser } from "@services/auth-service";
import { Person } from "@features/person";
import { Work, OmnibusItem } from "../types";
import { Language } from "../../../types/language";
import { getApiContent } from "@services/user-service";
import { getWorksByAuthor } from "@api/work/get-works-by-author";
import { saveOmnibusWorks, OmnibusData, OmnibusWorkData } from "@api/work/save-omnibus-works";

type PickerProps = {
    id: string;
    onClose: () => void;
};

interface OmnibusWork {
    id: number;
    author_str: string;
    title: string;
    orig_title: string;
    language_name: Language;
    pubyear: number;
    explanation?: string;
}

export const WorkOmnibusPicker = ({ id, onClose }: PickerProps) => {
    const user = useMemo(() => getCurrenUser(), []);
    const [works, setWorks] = useState<OmnibusWork[]>([]);
    const queryClient = useQueryClient();

    useEffect(() => {
        const getOmnibusWorks = async () => {
            try {
                const response = await getApiContent(`works/${id}/omnibus`, user);
                // Handle the new backend structure - list of omnibus items
                let omnibusWorks: OmnibusWork[] = [];

                omnibusWorks = response.data.map((item: OmnibusItem) => ({
                    id: item.work.id,
                    author_str: item.work.author_str,
                    title: item.work.title,
                    orig_title: item.work.orig_title,
                    language_name: item.work.language_name,
                    pubyear: item.work.pubyear,
                    explanation: item.explanation || "",
                }));
                setWorks(omnibusWorks);
            } catch (error) {
                console.error("Error fetching omnibus works:", error);
                setWorks([]);
            }
        };
        if (id) {
            getOmnibusWorks();
        }
    }, [id, user]);

    const saveWorksToOmnibus = async (works: OmnibusWork[]): Promise<number> => {
        // a failure is thrown to OmnibusPicker, which shows it in the dialog (forms.md step 4b)
        const worksData: OmnibusWorkData[] = works.map((work) => ({
            id: work.id,
            explanation: work.explanation || undefined
        }));
        const data: OmnibusData = { omnibus: parseInt(id), works: worksData };
        const response = await saveOmnibusWorks(data);
        onClose();
        queryClient.invalidateQueries({ queryKey: ["work", id] });
        return response.status || 200;
    };

    return (
        <>
            <OmnibusPicker source={works} saveCallback={saveWorksToOmnibus} />
        </>
    );
};

interface OmnibusPickerProps {
    source: OmnibusWork[];
    saveCallback: (works: OmnibusWork[]) => Promise<number>;
}

const OmnibusPicker = ({ source, saveCallback }: OmnibusPickerProps) => {
    const user = getCurrenUser();
    // Person selected in the dropdown
    const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
    // What the person field shows: the typed text, then the chosen person (#104)
    const [personInput, setPersonInput] = useState<Person | string | null>(null);
    // Works written by selected person
    const [personWorks, setPersonWorks] = useState<Work[]>([]);
    // Works that have been selected for this omnibus
    const [selectedOmnibusWorks, setSelectedOmnibusWorks] = useState<OmnibusWork[]>(source);
    // Reset the editable list when a new source arrives (adjusting state
    // during render, as React recommends, instead of in an effect).
    const [prevSource, setPrevSource] = useState(source);
    if (source !== prevSource) {
        setPrevSource(source);
        setSelectedOmnibusWorks(source);
    }
    // Work selected in the dropdown
    const [selectedWork, setSelectedWork] = useState<Work | null>(null);
    // People matching search query
    const [filteredPeople, setFilteredPeople] = useState<any>([]);

    const [, setHasChanged] = useState(false);
    const [saving, setSaving] = useState(false);
    const dialog = useFormDialog();
    // the works, their order or an explanation differ from the saved ones: closing asks first (forms.md step 4b)
    const key = (works: OmnibusWork[]) => works.map(w => `${w.id}:${w.explanation ?? ""}`).join("|");
    const listChanged = () => key(source) !== key(selectedOmnibusWorks);

    useEffect(() => {
        const getWorks = async () => {
            if (selectedPerson !== null && selectedPerson !== undefined) {
                try {
                    const works = await getWorksByAuthor(selectedPerson.id);
                    setPersonWorks(works);
                } catch (error) {
                    console.error("Error fetching works by author:", error);
                    setPersonWorks([]);
                }
            }
        };
        getWorks();
    }, [selectedPerson]);

    async function filterPeople(event: any) {
        const url = "filter/people/" + event.query;
        try {
            const response = await getApiContent(url, user);
            const p = response.data;
            setFilteredPeople(p);
            return p;
        } catch (error) {
            console.error("Error filtering people:", error);
            setFilteredPeople([]);
            return [];
        }
    }

    const addToSelected = () => {
        if (selectedWork === null) {
            return;
        }

        // Check if work is already in the list
        if (selectedOmnibusWorks.some(work => work.id === selectedWork.id)) {
            return;
        }

        const omnibusWork: OmnibusWork = {
            id: selectedWork.id,
            author_str: selectedWork.author_str,
            title: selectedWork.title,
            orig_title: selectedWork.orig_title,
            language_name: selectedWork.language_name,
            pubyear: selectedWork.pubyear,
            explanation: "",
        };

        const newWorks = [...selectedOmnibusWorks, omnibusWork];
        setSelectedOmnibusWorks(newWorks);
        setHasChanged(true);
    };

    const removeFromSelected = (id: number) => {
        const newWorks = selectedOmnibusWorks.filter((work) => work.id !== id);
        setSelectedOmnibusWorks(newWorks);
        setHasChanged(true);
    };

    const updateExplanation = (workId: number, explanation: string) => {
        const updatedWorks = selectedOmnibusWorks.map((work) =>
            work.id === workId ? { ...work, explanation } : work
        );
        setSelectedOmnibusWorks(updatedWorks);
        setHasChanged(true);
    };

    const itemTemplate = (item: OmnibusWork) => {
        return (
            <div className="flex flex-column p-2 border-1 border-200 mb-2">
                <div className="flex mb-2">
                    <div className="flex-1 flex-column mr-2">
                        <small className="text-600">Tekijä</small>
                        <div>{item.author_str}</div>
                    </div>
                    <div className="flex-1 flex-column mr-2">
                        <small className="text-600">Nimeke</small>
                        <div><b>{item.title}</b></div>
                    </div>
                    <div className="flex-1 flex-column mr-2">
                        <small className="text-600">Alkuperäinen nimeke</small>
                        <div>{item.orig_title && item.language_name?.id !== 7 ? item.orig_title : "-"}</div>
                    </div>
                    <div className="flex-none mr-2" style={{ width: '80px' }}>
                        <small className="text-600">Vuosi</small>
                        <div>{item.pubyear || "-"}</div>
                    </div>
                    <div className="flex-none">
                        <Button
                            type="button"
                            icon="pi pi-times"
                            text
                            className="form-rows-remove"
                            aria-label={`Poista teos ${item.title}`}
                            title={`Poista teos ${item.title}`}
                            onClick={() => removeFromSelected(item.id)}
                        />
                    </div>
                </div>
                <div className="flex">
                    <div className="flex-1">
                        <label className="text-600 text-sm block" htmlFor={`omnibus-explanation-${item.id}`}>Selitys</label>
                        <InputText
                            id={`omnibus-explanation-${item.id}`}
                            value={item.explanation || ""}
                            placeholder="Lisää selitys..."
                            className="w-full"
                            onChange={(e) => updateExplanation(item.id, e.target.value)}
                            onKeyDown={(e) => {
                                // Prevent OrderList from intercepting key events
                                e.stopPropagation();
                            }}
                            onKeyUp={(e) => {
                                // Prevent OrderList from intercepting key events
                                e.stopPropagation();
                            }}
                            onKeyPress={(e) => {
                                // Prevent OrderList from intercepting key events
                                e.stopPropagation();
                            }}
                        />
                    </div>
                </div>
            </div>
        );
    };

    const dropDownWorkTemplate = (item: Work) => {
        let workTitle = item.title;
        if (item.orig_title && item.language_name?.id !== 7) {
            workTitle += ` (${item.orig_title})`;
        }
        if (item.pubyear) {
            workTitle += ` (${item.pubyear})`;
        }
        return <div>{workTitle}</div>;
    };

    const clearPerson = () => {
        setSelectedPerson(null);
        setPersonInput(null);
        setPersonWorks([]);
    };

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
            </div>
        );
    };

    // one click one save; a failure stays in the dialog with the list as it was (forms.md step 4b)
    const onSave = async (works: OmnibusWork[]) => {
        setSaving(true);
        dialog?.clearError();
        try {
            await saveCallback(works);
        } catch (error) {
            if (dialog) dialog.fail(saveErrorMessage(error));
            else console.error("Error saving omnibus works:", error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="card mt-3">
            <DialogChanges changes={() => (listChanged() ? ["omnibus"] : [])} />
            <div className="grid">
                <div className="form-picker-search field col-12">
                        <FormField id="omnibus-person" label="Henkilö">
                            <AutoComplete
                                inputId="omnibus-person"
                                field="name"
                                delay={500}
                                minLength={2}
                                name="people"
                                value={personInput}
                                suggestions={filteredPeople}
                                completeMethod={filterPeople}
                                onChange={(e) => setPersonInput(e.value)}
                                onSelect={(e) => setSelectedPerson(e.value)}
                                onClear={() => clearPerson()}
                                itemTemplate={personTemplate}
                            />
                        </FormField>
                        <FormField id="omnibus-work" label="Teos">
                            <Dropdown
                                inputId="omnibus-work"
                                name="works"
                                options={personWorks}
                                value={selectedWork}
                                onChange={(e) => setSelectedWork(e.value)}
                                optionLabel="title"
                                itemTemplate={dropDownWorkTemplate}
                                filter
                                className="w-full"
                                placeholder="Valitse henkilön teos"
                            />
                        </FormField>
                        <span className="align-self-end">
                            <Button onClick={addToSelected} disabled={selectedWork === null}>
                                Lisää
                            </Button>
                        </span>
                </div>
                <div className="field col-12">
                    <h4 className="mb-2">Valitut teokset</h4>
                    <small className="text-600 mb-2 block">
                        Voit järjestellä teoksia vetämällä ja pudottamalla. Lisää selitykseen tietoa siitä, miten teos esiintyy kokoomateoksessa.
                    </small>
                    {selectedOmnibusWorks && (
                        <OrderList
                            dataKey="id"
                            value={selectedOmnibusWorks}
                            onChange={(e) => setSelectedOmnibusWorks(e.value)}
                            itemTemplate={itemTemplate}
                            dragdrop
                        />
                    )}
                </div>
                <div className="field col-12">
                    <SaveButton saving={saving} onClick={() => onSave(selectedOmnibusWorks)} />
                </div>
            </div>
        </div>
    );
};

export default OmnibusPicker;