import { Controller, RegisterOptions, UseFormReturn } from "react-hook-form";
import { SelectButton } from "primereact/selectbutton";

import { describedBy, FormField, isRequired } from "../form-field";

interface FormChoiceChipsProps {
    name: string;
    methods: UseFormReturn<any, any>;
    label: string;
    options: object[];
    /** The option's text (default "name"); options are compared by `dataKey` (default "id"), or the value is the option's `optionValue`. */
    optionLabel?: string;
    dataKey?: string;
    optionValue?: string;
    multiple?: boolean;
    rules?: RegisterOptions;
    hint?: string;
    disabled?: boolean;
    /** Whether clicking the chosen chip again empties the field; by default only an optional one can be emptied. */
    allowEmpty?: boolean;
}

/**
 * A short closed list as choices in view (forms.md 3: work type, genres, binding…): PrimeReact's SelectButton drawn as chips. A required
 * single choice can't be emptied by clicking it again.
 */
export const FormChoiceChips = ({ name, methods, label, options, optionLabel = "name", dataKey = "id", optionValue, multiple, rules, hint, disabled, allowEmpty }: FormChoiceChipsProps) => (
    <Controller name={name} control={methods.control} rules={rules}
        render={({ field, fieldState }) => {
            const error = fieldState.error?.message?.toString();
            const required = isRequired(rules);
            return (
                <FormField id={name} changed={fieldState.isDirty} label={label} required={required} hint={hint} error={error} group>
                    <SelectButton value={field.value} onChange={e => field.onChange(e.value)} options={options} optionLabel={optionLabel}
                        dataKey={optionValue ? undefined : dataKey} optionValue={optionValue} multiple={multiple} allowEmpty={allowEmpty ?? (multiple || !required)} disabled={disabled}
                        className="form-chips" aria-describedby={describedBy(name, error, hint)} />
                </FormField>
            );
        }} />
);
