import { Controller, UseFormReturn } from "react-hook-form"
import { AutoComplete, AutoCompleteProps } from "primereact/autocomplete"
import { classNames } from 'primereact/utils'
import { FormEventHandler } from "react"

import { describedBy, FormField, isRequired } from "../form-field"

interface FormAutoCompleteProps extends AutoCompleteProps {
  name: string,
  methods: UseFormReturn<any, any>,
  label: string,
  labelClass?: string,
  hint?: string,
  tagFunction?: FormEventHandler
}

export const FormAutoComplete = ({ name, methods, label, labelClass, hint, ...rest }: FormAutoCompleteProps) => (
  <Controller
    name={name}
    control={methods.control}
    render={({ field, fieldState }) => {
      const error = fieldState.error?.message?.toString();
      return (
        <FormField id={name} changed={fieldState.isDirty} label={label} required={isRequired(undefined, labelClass)} hint={hint} error={error}>
          <AutoComplete
            {...field}
            inputId={name}
            field={rest.field ? rest.field : "name"}
            delay={rest.delay ? rest.delay : 300}
            minLength={rest.minLength ? rest.minLength : 2}
            // the input fills its column (it used to stop short of it)
            className={classNames({ 'p-invalid': !!error }, "w-full")}
            inputClassName="w-full"
            aria-describedby={describedBy(name, error, hint)}
            {...rest}
          />
        </FormField>
      );
    }}
  />
)
