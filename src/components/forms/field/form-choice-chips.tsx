import { Controller, RegisterOptions, UseFormReturn } from "react-hook-form";
import { SelectButton } from "primereact/selectbutton";

import { describedBy, FormField, isRequired } from "../form-field";

interface FormChoiceChipsProps {
    name: string;
    methods: UseFormReturn<any, any>;
    label: string;
    options: object[];
    /** The option's text (default "name"); options are compared by `dataKey` (default "id"). */
    optionLabel?: string;
    dataKey?: string;
    multiple?: boolean;
    rules?: RegisterOptions;
    hint?: string;
    disabled?: boolean;
}

/**
 * A short closed list as choices in view (forms.md 3: work type, genres, binding…): PrimeReact's SelectButton drawn as chips. A required
 * single choice can't be emptied by clicking it again.
 */
export const FormChoiceChips = ({ name, methods, label, options, optionLabel = "name", dataKey = "id", multiple, rules, hint, disabled }: FormChoiceChipsProps) => (
    <Controller name={name} control={methods.control} rules={rules}
        render={({ field, fieldState }) => {
            const error = fieldState.error?.message?.toString();
            const required = isRequired(rules);
            return (
                <FormField id={name} label={label} required={required} hint={hint} error={error} group>
                    <SelectButton value={field.value} onChange={e => field.onChange(e.value)} options={options} optionLabel={optionLabel}
                        dataKey={dataKey} multiple={multiple} allowEmpty={multiple || !required} disabled={disabled}
                        className="form-chips" aria-describedby={describedBy(name, error, hint)} />
                </FormField>
            );
        }} />
);
