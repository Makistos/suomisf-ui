import { Controller, RegisterOptions, UseFormReturn } from "react-hook-form"
import { Dropdown, DropdownProps } from "primereact/dropdown"
import { classNames } from 'primereact/utils'

import { describedBy, FormField, isRequired } from "../form-field"

interface FormDropdownProps extends DropdownProps {
  name: string,
  methods: UseFormReturn<any, any>,
  label: string,
  rules?: RegisterOptions,
  labelClass?: string,
  hint?: string,
}

export const FormDropdown = ({ name, methods, label, rules, labelClass, hint, ...rest }: FormDropdownProps) => (
  <Controller
    name={name}
    control={methods.control}
    rules={rules}
    render={({ field, fieldState }) => {
      const error = fieldState.error?.message?.toString();
      const required = isRequired(rules, labelClass);
      return (
        // the label used to be empty (the value alone showed, "Romaani"); now it is above the field like the others
        <FormField id={name} changed={fieldState.isDirty} label={label} required={required} hint={hint} error={error}>
          <Dropdown
            {...field}
            inputId={name}
            optionLabel={rest.optionLabel ? rest.optionLabel : "name"}
            className={classNames({ 'p-invalid': !!error }, "w-full")}
            ariaLabel={label}
            aria-describedby={describedBy(name, error, hint)}
            {...rest}
          />
        </FormField>
      );
    }}
  />
)
