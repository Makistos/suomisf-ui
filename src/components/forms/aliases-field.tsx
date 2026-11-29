import { useState, useMemo } from "react";
import { useFormContext, useFieldArray, Controller, useWatch } from "react-hook-form";
import { AutoComplete } from "primereact/autocomplete";

import { PersonBrief } from "../../features/person";
import { getApiContent } from "../../services/user-service";
import { getCurrenUser } from "../../services/auth-service";
import { FormCell, FormRow, FormRows } from "./form-field";

interface AliasesFieldProps {
    disabled?: boolean;
}

const emptyAlias: PersonBrief = {
    id: 0,
    name: "",
    alt_name: "",
    fullname: ""
};

// Module-level: defined inside AliasesField it was a new component type on every render, so a row remounted whenever the form re-rendered.
const AliasRow = ({ index, disabled, onRemove }: { index: number; disabled?: boolean; onRemove: (index: number) => void }) => {
    const user = useMemo(() => getCurrenUser(), []);
    const { control } = useFormContext();
    const [filteredPeople, setFilteredPeople] = useState<any[]>([]);
    const alias = useWatch({ control, name: `aliases.${index}` }) as PersonBrief | undefined;

    const filterPeople = async (event: any) => {
        const url = "filter/people/" + event.query;
        const response = await getApiContent(url, user);
        setFilteredPeople(response.data);
    };

    return (
        <FormRow removeLabel={`Poista alias ${alias?.name || index + 1}`} onRemove={() => onRemove(index)} disabled={disabled}>
            <FormCell label="Alias">
                <Controller
                    name={`aliases.${index}` as const}
                    control={control}
                    render={({ field }) => (
                        <AutoComplete
                            {...field}
                            field="name"
                            completeMethod={filterPeople}
                            suggestions={filteredPeople}
                            minLength={3}
                            aria-label="Alias"
                            forceSelection
                            delay={300}
                            className="w-full"
                            inputClassName="w-full"
                            disabled={disabled}
                            inputRef={field.ref}
                        />
                    )}
                />
            </FormCell>
        </FormRow>
    );
};

/** A person's aliases as rows (forms.md 4). */
export const AliasesField = ({ disabled }: AliasesFieldProps) => {
    const { control } = useFormContext();
    const { fields, append, remove } = useFieldArray({
        control,
        name: "aliases"
    });

    return (
        <FormRows id="aliases" label="Aliakset" columns={["Alias"]} template="minmax(0, 1fr)" addLabel="Lisää alias"
            onAdd={() => append(emptyAlias)} disabled={disabled} empty={fields.length === 0}>
            {fields.map((field, index) => <AliasRow key={field.id} index={index} disabled={disabled} onRemove={remove} />)}
        </FormRows>
    );
};
