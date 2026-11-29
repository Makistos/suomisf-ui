import { Controller, RegisterOptions, UseFormReturn } from "react-hook-form"
import { InputNumber, InputNumberProps } from "primereact/inputnumber"
import { classNames } from 'primereact/utils'

import { describedBy, FormField, isRequired } from "../form-field"

interface FormInputNumberProps extends InputNumberProps {
  name: string,
  methods: UseFormReturn<any, any>,
  rules?: RegisterOptions,
  label?: string,
  labelClass?: string,
  hint?: string,
}

export const FormInputNumber = ({ name, methods, rules, label, labelClass, hint, ...rest }: FormInputNumberProps) => (
  <Controller
    name={name}
    control={methods.control}
    rules={rules}
    render={({ field, fieldState }) => {
      const error = fieldState.error?.message?.toString();
      const required = isRequired(rules, labelClass);
      return (
        <FormField id={name} changed={fieldState.isDirty} label={label} required={required} hint={hint} error={error}>
          <InputNumber
            inputId={field.name}
            inputRef={field.ref}
            value={field.value}
            useGrouping={rest.useGrouping ? rest.useGrouping : false}
            onBlur={field.onBlur}
            onValueChange={(e) => field.onChange(e.value)}
            className={classNames({ 'p-invalid': !!error }, "w-full")}
            // The wrapper alone being w-full left the <input> at its default width, overflowing narrow columns.
            inputClassName="w-full"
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
