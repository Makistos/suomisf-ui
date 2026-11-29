import { Controller, RegisterOptions, UseFormReturn } from "react-hook-form"
import { InputText, InputTextProps } from "primereact/inputtext"
import { classNames } from 'primereact/utils'

import { describedBy, FormField, isRequired } from "../form-field"

interface FormInputTextProps extends InputTextProps {
  name: string,
  methods: UseFormReturn<any, any>,
  rules?: RegisterOptions,
  label: string,
  labelClass?: string,
  hint?: string,
}

export const FormInputText = ({ name, methods, rules, label, labelClass, hint, ...rest }: FormInputTextProps) => (
  <Controller
    name={name}
    control={methods.control}
    rules={rules}
    render={({ field, fieldState }) => {
      const error = fieldState.error?.message?.toString();
      const required = isRequired(rules, labelClass);
      return (
        <FormField id={name} changed={fieldState.isDirty} label={label} required={required} hint={hint} error={error}>
          <InputText
            {...field}
            id={name}
            value={field.value ? field.value : ''}
            className={classNames({ "p-invalid": !!error }, "w-full")}
            aria-required={required || undefined}
            aria-invalid={!!error || undefined}
            aria-describedby={describedBy(name, error, hint)}
            {...rest}
          />
        </FormField>
      );
    }}
  />
)
