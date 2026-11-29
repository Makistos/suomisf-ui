import "./forms.css";

import { CSSProperties, ReactNode } from "react";
import { RegisterOptions } from "react-hook-form";
import { Button } from "primereact/button";
import { classNames } from "primereact/utils";

/** Required by its rules, or marked so by the older `labelClass="required-field"`. */
export const isRequired = (rules?: RegisterOptions, labelClass?: string) => !!rules?.required || labelClass === "required-field";

/** The id of what describes a field: its error when there is one, else its hint. */
export const describedBy = (id: string, error?: string, hint?: ReactNode) =>
    (error ? `${id}-error` : hint ? `${id}-hint` : undefined);

interface FormFieldProps {
    /** The control's id (its label points at it), or for a group the group's id. */
    id: string;
    label?: ReactNode;
    required?: boolean;
    hint?: ReactNode;
    error?: string;
    /** Several controls (chips, rows): the label names the group instead of pointing at one control. */
    group?: boolean;
    /** The label only for screen readers, when a section heading above already says it on screen. */
    labelHidden?: boolean;
    /** The value differs from the saved one: a thin mark at the field's left edge (forms.md 6). */
    changed?: boolean;
    className?: string;
    children: ReactNode;
}

/**
 * One field (docs/ui-redesign/pages/forms.md, step 2): its label above it, always visible and in the same place whether the field is empty
 * or filled; a required field marked with *; a hint under it, which an error replaces, so no line is kept empty for errors.
 */
export const FormField = ({ id, label, required, hint, error, group, labelHidden, changed, className, children }: FormFieldProps) => {
    const labelClass = classNames("form-field-label", { "p-hidden-accessible": labelHidden });
    const text = (
        <>
            {typeof label === "string" ? label.trim() : label}
            {required && <span className="form-field-required" aria-hidden="true"> *</span>}
        </>
    );
    return (
        <div className={classNames("form-field", { "form-field-invalid": !!error, "form-field-changed": changed }, className)}
            role={group ? "group" : undefined} aria-labelledby={group && label ? `${id}-label` : undefined}>
            {label && (group
                ? <span id={`${id}-label`} className={labelClass}>{text}</span>
                : <label htmlFor={id} className={labelClass}>{text}</label>)}
            {children}
            {error ? <small id={`${id}-error`} className="form-field-error">{error}</small>
                : hint ? <small id={`${id}-hint`} className="form-field-hint">{hint}</small> : null}
        </div>
    );
};

/** A dialog's title that names the record (forms.md 1): "Muokkaa teosta" above "Dyynin messias". */
export const FormTitle = ({ action, name }: { action: string; name?: string | null }) => (
    <span className="form-title">
        {/* the space keeps the two read as words: "Muokkaa teosta Dyynin messias" */}
        {name ? <><span className="form-title-action">{action}</span>{" "}<span className="form-title-name">{name}</span></> : action}
    </span>
);

/** A titled part of a long form (forms.md 2). */
export const FormSection = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
    <section className="form-section" aria-labelledby={`${id}-title`}>
        <h3 id={`${id}-title`} className="form-section-title">{title}</h3>
        {children}
    </section>
);

/**
 * Repeated rows (authors, links, aliases; forms.md 4): the column names above the rows on a wide screen and above each field on a phone,
 * a named delete button on each row, and one add button under them. `template` is the rows' grid columns, e.g. "2fr 1.3fr 1.5fr".
 */
export const FormRows = ({ id, label, columns, template, addLabel, onAdd, disabled, hint, children, empty, hideLabel }: {
    id: string; label: string; columns: string[]; template: string; addLabel: string; onAdd: () => void; disabled?: boolean;
    hint?: ReactNode; children: ReactNode; empty: boolean;
    /** The label only for screen readers, when a section heading above already says it on screen. */
    hideLabel?: boolean;
}) => (
    <div className="form-field form-rows" role="group" aria-labelledby={`${id}-label`} id={id}
        style={{ "--form-rows-template": template } as CSSProperties}>
        <span id={`${id}-label`} className={classNames("form-field-label", { "p-hidden-accessible": hideLabel })}>{label}</span>
        {!empty && (
            <div className="form-rows-head" aria-hidden="true">
                {columns.map(c => <span key={c}>{c}</span>)}
                <span />
            </div>
        )}
        {children}
        <Button type="button" text icon="pi pi-plus" label={addLabel} onClick={onAdd} disabled={disabled} className="form-rows-add" />
        {hint && <small className="form-field-hint">{hint}</small>}
    </div>
);

/** One row of FormRows: its cells, then the named delete button. */
export const FormRow = ({ children, removeLabel, onRemove, disabled, canRemove = true }: {
    children: ReactNode; removeLabel: string; onRemove: () => void; disabled?: boolean; canRemove?: boolean;
}) => (
    <div className="form-rows-row">
        {children}
        <Button type="button" text rounded icon="pi pi-trash" aria-label={removeLabel} title={removeLabel}
            onClick={onRemove} disabled={disabled || !canRemove} className="form-rows-remove" />
    </div>
);

/** One cell of a row; its column name shows above it on a phone, where the column names row is hidden. */
export const FormCell = ({ label, children }: { label: string; children: ReactNode }) => (
    <div className="form-rows-cell">
        <span className="form-rows-cell-label" aria-hidden="true">{label}</span>
        {children}
    </div>
);
