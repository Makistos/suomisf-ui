import { useEffect, useMemo, useState } from "react"

import { Controller, useFieldArray, useFormContext, useWatch } from "react-hook-form"
import { AutoComplete, AutoCompleteCompleteEvent } from "primereact/autocomplete";
import { InputText } from "primereact/inputtext"
import { classNames } from "primereact/utils"

import { getCurrenUser } from "../../services/auth-service"
import { LinkType } from "../../types/link"
import { getApiContent } from "../../services/user-service";
import { FormCell, FormRow, FormRows } from "./form-field";

// The kind of entity the links belong to. Determines which existing link
// descriptions are offered as autocomplete options.
export type LinkOwnerType =
  | "person"
  | "work"
  | "publisher"
  | "bookseries"
  | "pubseries"
  | "award"
  | "story";

interface LinksFieldProps {
  id: string,
  disabled: boolean,
  linkType: LinkOwnerType,
  /** When the form's section heading already says "Linkit". */
  hideLabel?: boolean
}

const emptyLink: LinkType = { link: "", description: "" };

// Module-level: defined inside LinksField it was a new component type on every render, so a row remounted (and lost focus) whenever
// the form re-rendered.
const LinkRow = ({ index, descriptions, disabled, canRemove, onRemove }: {
  index: number, descriptions: string[], disabled: boolean, canRemove: boolean, onRemove: (index: number) => void
}) => {
  const { control } = useFormContext();
  const [filteredDescriptions, setFilteredDescriptions] = useState<string[]>([]);
  const row = useWatch({ control, name: `links.${index}` }) as LinkType | undefined;

  const searchDescriptions = (event: AutoCompleteCompleteEvent) => {
    const query = event.query.toLowerCase();
    setFilteredDescriptions(query ? descriptions.filter((d) => d.toLowerCase().includes(query)) : [...descriptions]);
  };
  const name = row?.description || row?.link || `${index + 1}`;

  return (
    <FormRow removeLabel={`Poista linkki ${name}`} onRemove={() => onRemove(index)} disabled={disabled} canRemove={canRemove}>
      <FormCell label="Osoite">
        <Controller
          name={`links.${index}.link` as const}
          control={control}
          render={({ field, fieldState }) => (
            <InputText
              {...field}
              value={field.value ?? ""}
              aria-label="Osoite"
              placeholder="https://…"
              disabled={disabled}
              className={classNames({ 'p-invalid': fieldState.error }, "w-full")}
            />
          )}
        />
      </FormCell>
      <FormCell label="Sivusto">
        <Controller
          name={`links.${index}.description` as const}
          control={control}
          render={({ field, fieldState }) => (
            <AutoComplete
              {...field}
              completeMethod={searchDescriptions}
              suggestions={filteredDescriptions}
              aria-label="Sivusto"
              forceSelection={false}
              dropdown
              delay={300}
              className={classNames({ "p-invalid": fieldState.error }, "w-full")}
              inputClassName="w-full"
              disabled={disabled}
              inputRef={field.ref}
            />
          )}
        />
      </FormCell>
    </FormRow>
  )
}

/** A record's links as rows: Osoite, Sivusto (forms.md 4). The last row can't be removed; empty it instead. */
export const LinksField = ({ id, disabled, linkType, hideLabel }: LinksFieldProps) => {
  const user = useMemo(() => { return getCurrenUser() }, [])
  const [descriptions, setDescriptions] = useState<string[]>([]);
  const { control } = useFormContext();
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'links',
  });

  useEffect(() => {
    let active = true;
    getApiContent("filter/linknames/" + linkType, user)
      .then((response) => {
        if (active && Array.isArray(response.data)) {
          setDescriptions(response.data);
        }
      })
      .catch(() => { /* ignore, autocomplete just stays empty */ });
    return () => { active = false; };
  }, [user, linkType]);

  return (
    <FormRows id={id} label="Linkit" columns={["Osoite", "Sivusto"]} template="minmax(0, 3fr) minmax(0, 1.4fr)"
      addLabel="Lisää linkki" onAdd={() => append(emptyLink)} disabled={disabled} empty={fields.length === 0} hideLabel={hideLabel}>
      {fields.map((field, index) =>
        <LinkRow key={field.id} index={index} descriptions={descriptions} disabled={disabled} canRemove={fields.length > 1} onRemove={remove} />
      )}
    </FormRows>
  )
}
