import { Controller, UseFormReturn } from "react-hook-form"
import { AutoComplete, AutoCompleteProps } from "primereact/autocomplete"
import { classNames } from 'primereact/utils'
import { FormEventHandler, useState } from "react"

import { describedBy, FormField, isRequired } from "../form-field"

interface FormAutoCompleteProps extends AutoCompleteProps {
  name: string,
  methods: UseFormReturn<any, any>,
  label: string,
  labelClass?: string,
  hint?: string,
  /** When given, a typed name that doesn't exist is offered as "Lisää uusi: …" and added as a new tag (id 0). */
  tagFunction?: FormEventHandler
}

/**
 * Subject tags as tokens in one box with the field to add more (forms.md 4). A new tag is added from the suggestions ("Lisää uusi: …");
 * the separate block button and its dialog, which did the same, are gone.
 */
export const FormTagAutoComplete = ({ name, methods, label, labelClass, hint, tagFunction, ...rest }: FormAutoCompleteProps) => {
  const [currentQuery, setCurrentQuery] = useState("");
  const shownHint = hint ?? (tagFunction ? "Kirjoita ja valitse ehdotuksista; uusi asiasana lisätään valinnalla Lisää uusi." : undefined);

  const wrappedCompleteMethod = (e: any) => {
    if (tagFunction) setCurrentQuery(e.query);
    rest.completeMethod?.(e);
  };

  const enrichedSuggestions = (() => {
    const base = rest.suggestions ?? [];
    if (!tagFunction || !currentQuery.trim()) return base;
    const exactMatch = base.some((s: any) =>
      s.name?.toLowerCase() === currentQuery.trim().toLowerCase()
    );
    if (exactMatch) return base;
    return [{ id: 0, name: currentQuery.trim(), _isCreate: true }, ...base];
  })();

  const itemTemplate = (item: any) => {
    if (item._isCreate) {
      return <><i className="pi pi-plus-circle mr-2" />Lisää uusi: "{item.name}"</>;
    }
    if (rest.itemTemplate) {
      return (rest.itemTemplate as Function)(item);
    }
    return item[typeof rest.field === 'string' ? rest.field : 'name'];
  };

  return (
    <Controller
      name={name}
      control={methods.control}
      render={({ field, fieldState }) => {
        const error = fieldState.error?.message?.toString();
        return (
          <FormField id={name} changed={fieldState.isDirty} label={label} required={isRequired(undefined, labelClass)} hint={shownHint} error={error}>
            <AutoComplete
              {...field}
              inputId={name}
              field={rest.field ? rest.field : "name"}
              delay={rest.delay ? rest.delay : 300}
              minLength={rest.minLength ? rest.minLength : 2}
              className={classNames({ 'p-invalid': !!error }, "w-full")}
              inputClassName="w-full"
              aria-describedby={describedBy(name, error, shownHint)}
              {...rest}
              onChange={(e) => {
                if (Array.isArray(e.value)) {
                  field.onChange({ ...e, value: e.value.map(({ _isCreate, ...item }: any) => item) });
                } else {
                  field.onChange(e);
                }
              }}
              completeMethod={wrappedCompleteMethod}
              suggestions={enrichedSuggestions}
              itemTemplate={itemTemplate}
            />
          </FormField>
        );
      }}
    />
  )
}
