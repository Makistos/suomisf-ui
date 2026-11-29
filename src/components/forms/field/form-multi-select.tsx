import { Controller, UseFormReturn } from "react-hook-form"
import { MultiSelect, MultiSelectProps } from "primereact/multiselect"
import { classNames } from 'primereact/utils'

import { describedBy, FormField, isRequired } from "../form-field"

interface FormMultiSelectProps extends MultiSelectProps {
  name: string,
  methods: UseFormReturn<any, any>,
  label: string,
  labelClass?: string,
  hint?: string,
}

export const FormMultiSelect = ({ name, methods, label, labelClass, hint, ...rest }: FormMultiSelectProps) => (
  <Controller
    name={name}
    control={methods.control}
    render={({ field, fieldState }) => {
      const error = fieldState.error?.message?.toString();
      return (
        <FormField id={name} changed={fieldState.isDirty} label={label} required={isRequired(undefined, labelClass)} hint={hint} error={error}>
          <MultiSelect
            {...field}
            inputId={name}
            optionLabel={rest.optionLabel ? rest.optionLabel : "name"}
            display={rest.display ? rest.display : 'chip'}
            scrollHeight={rest.scrollHeight ? rest.scrollHeight : "400px"}
            className={classNames({ 'p-invalid': !!error }, "w-full")}
            showClear
            showSelectAll={rest.showSelectAll ? rest.showSelectAll : false}
            aria-describedby={describedBy(name, error, hint)}
            {...rest}
          />
        </FormField>
      );
    }}
  />
)
