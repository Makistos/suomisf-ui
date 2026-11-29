import { useId } from "react"
import { Controller, UseFormReturn } from "react-hook-form"
import { Editor, EditorProps } from "primereact/editor"

import { FormField } from "../form-field"

interface FormEditorProps extends EditorProps {
  name: string,
  methods: UseFormReturn<any, any>,
  style?: React.CSSProperties,
  disabled: boolean,
  label?: string,
  hint?: string,
  /** The label only for screen readers, when a section heading above already says it on screen. */
  hideLabel?: boolean,
}

/**
 * The toolbar keeps the formats the texts use (forms.md 5): of 6,456 work descriptions 2,852 use italic, 1,505 bold, 15 links, 4 lists;
 * none images, code blocks, fonts or colours (the 231 pasted colour styles go with Poista muotoilu). Stored text isn't limited to these,
 * so a description with a heading keeps it.
 */
export const EditorToolbar = () => (
  <span className="ql-formats">
    <button type="button" className="ql-bold" aria-label="Lihavointi" title="Lihavointi" />
    <button type="button" className="ql-italic" aria-label="Kursiivi" title="Kursiivi" />
    <button type="button" className="ql-link" aria-label="Linkki" title="Linkki" />
    <button type="button" className="ql-list" value="bullet" aria-label="Luettelo" title="Luettelo" />
    <button type="button" className="ql-list" value="ordered" aria-label="Numeroitu luettelo" title="Numeroitu luettelo" />
    <button type="button" className="ql-clean" aria-label="Poista muotoilu" title="Poista muotoilu" />
  </span>
)

/** PrimeReact's Editor (decided), with the toolbar above, its label above it, and room that grows with the text. */
export const FormEditor = ({ name, methods, style, disabled, label, hint, hideLabel, ...rest }: FormEditorProps) => {
  const labelId = `${useId()}-${name}`;
  return (
    <Controller
      name={name}
      control={methods.control}
      render={({ field, fieldState }) => (
        <FormField id={labelId} label={label} hint={hint} group labelHidden={hideLabel} changed={fieldState.isDirty} className="form-editor">
          <Editor
            {...field}
            // the room grows with the text instead of a fixed height
            style={{ ...style, height: undefined }}
            readOnly={disabled}
            headerTemplate={<EditorToolbar />}
            onTextChange={(e) => field.onChange(e.htmlValue)}
            onLoad={(quill) => {
              // the editable area is named by the label above it
              if (label) quill.root.setAttribute("aria-labelledby", `${labelId}-label`);
              // the link box Quill opens from the toolbar (its texts are in forms.css)
              quill.container.querySelector(".ql-tooltip input")?.setAttribute("aria-label", "Linkin osoite");
            }}
            {...rest}
            value={field.value}
            name={name}
          />
        </FormField>
      )}
    />
  )
}
