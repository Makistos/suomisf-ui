import { createContext, ReactNode, useCallback, useContext, useDebugValue, useEffect, useMemo, useRef, useState } from "react";
import { Dialog, DialogProps } from "primereact/dialog";
import { Button } from "primereact/button";
import { UseFormReturn } from "react-hook-form";

import { changesMessage, dirtyFieldNames, failSentence, FIELD_LABELS } from "./form-dialog-utils";
import "./forms.css";

/**
 * What a form inside a FormDialog tells it (docs/ui-redesign/pages/forms.md, step 1): its unsaved fields, so closing asks first,
 * and a failed save, shown in the dialog instead of closing it.
 */
export interface FormDialogApi {
    /**
     * The form's way to tell its changed fields by name ([] when nothing is unsaved). The dialog asks at the moment of closing, so a
     * keystroke just before Esc counts too. Returns the function that removes it.
     */
    register: (changes: () => string[]) => () => void;
    /** Shows why the save failed at the top of the dialog; the dialog and the form stay as they were. */
    fail: (message: string) => void;
    clearError: () => void;
}

const FormDialogContext = createContext<FormDialogApi | null>(null);

/** The surrounding FormDialog, or null when the form is shown elsewhere (it then reports as before). */
export const useFormDialog = () => useContext(FormDialogContext);

/** Tells a react-hook-form form's unsaved fields to its FormDialog; also clears an old error when the form opens. */
export const useFormChanges = (methods: UseFormReturn<any, any>) => {
    const dialog = useFormDialog();
    // react-hook-form keeps isDirty and dirtyFields up to date only once they are read during render
    const { isDirty, dirtyFields } = methods.formState;
    useDebugValue({ isDirty, dirtyFields });
    useEffect(() => {
        if (!dialog) return;
        dialog.clearError();
        return dialog.register(() => (methods.formState.isDirty
            ? dirtyFieldNames(methods.formState.dirtyFields as Record<string, unknown>) : []));
    }, [dialog, methods]);
    return dialog;
};

/**
 * The save button of a form: disabled while its request is on its way, so one click is one save. A dialog that isn't a <form> (the
 * pickers) gives `onClick`.
 */
export const SaveButton = ({ saving, disabled, label = "Tallenna", className = "w-full justify-content-center", onClick }: {
    saving: boolean; disabled?: boolean; label?: string; className?: string; onClick?: () => void;
}) => (
    <Button type={onClick ? "button" : "submit"} onClick={onClick} disabled={disabled || saving} aria-busy={saving} className={className}>
        {saving ? "Tallennetaan…" : label}
    </Button>
);

/**
 * Tells the surrounding FormDialog what is unsaved, for a dialog whose state isn't a react-hook-form form (the pickers, the prices
 * dialog). `changes` is asked at the moment of closing, so it always sees the latest state.
 */
export const DialogChanges = ({ changes }: { changes: () => string[] }) => {
    const dialog = useFormDialog();
    const latest = useRef(changes);
    useEffect(() => { latest.current = changes; });
    useEffect(() => {
        if (!dialog) return;
        dialog.clearError();
        return dialog.register(() => latest.current());
    }, [dialog]);
    return null;
};

/**
 * PrimeReact's Dialog for a form: closing it (Esc, ×) with unsaved changes asks first and names them; a failed save is shown at the
 * top of the dialog. A successful save closes it as before, through the host's own callback.
 */
export const FormDialog = ({ onHide, children, visible, error: shownError, ...rest }: DialogProps & {
    children?: ReactNode;
    /** A failure to show, for a dialog that keeps its state above the dialog (the prices dialog); forms use the context's fail. */
    error?: string | null;
}) => {
    const [ownError, setError] = useState<string | null>(null);
    const error = shownError ?? ownError;
    // each form inside tells its changed fields when asked
    const sources = useRef(new Set<() => string[]>());
    const [asking, setAsking] = useState(false);
    const [askText, setAskText] = useState("");
    const body = useRef<HTMLDivElement>(null);
    const alert = useRef<HTMLDivElement>(null);

    const register = useCallback((changes: () => string[]) => {
        sources.current.add(changes);
        return () => { sources.current.delete(changes); };
    }, []);
    const changedFields = () => [...sources.current].flatMap(changes => changes());
    const fail = useCallback((message: string) => setError(message), []);
    const clearError = useCallback(() => setError(null), []);
    const api = useMemo<FormDialogApi>(() => ({ register, fail, clearError }), [register, fail, clearError]);

    // a failed save: the message into view and focus, so it is read out
    useEffect(() => {
        if (!error) return;
        body.current?.closest(".p-dialog-content")?.scrollTo({ top: 0 });
        alert.current?.focus();
    }, [error]);

    // reloading or closing the tab with unsaved changes: the browser's own question
    useEffect(() => {
        if (!visible) return;
        const warn = (e: BeforeUnloadEvent) => {
            if ([...sources.current].some(changes => changes().length > 0)) { e.preventDefault(); e.returnValue = ""; }
        };
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, [visible]);

    const close = () => {
        setAsking(false);
        setError(null);
        onHide();
    };
    // the changed fields by the names the admin sees: the field's own label, else a known name
    // the changed fields by the names the admin sees, in the form's order: the field's own label, else a known name (those last)
    const labels = (changes: string[]) => {
        const all = [...(body.current?.querySelectorAll<HTMLLabelElement>("label[for]") ?? [])];
        return changes
            .map(name => {
                const at = all.findIndex(l => l.htmlFor === name);
                const label = at >= 0 ? all[at].textContent?.replace(/\*/g, "").trim() : "";
                return { label: label || FIELD_LABELS[name] || name, at: at >= 0 ? at : all.length };
            })
            .sort((a, b) => a.at - b.at)
            .map(l => l.label);
    };
    const requestClose = () => {
        // PrimeReact also calls onHide when its close animation ends; by then the host has closed the dialog itself (after a
        // successful save, say), so only a close the admin asked for (Esc, ×) while it is still open is checked for changes
        const changes = visible ? changedFields() : [];
        if (changes.length === 0) { close(); return; }
        setAskText(changesMessage(labels(changes)));
        setAsking(true);
    };

    return (
        <>
            <Dialog {...rest} visible={visible} onHide={requestClose}>
                <FormDialogContext.Provider value={api}>
                    <div ref={body} className="form-dialog-body">
                        {error && (
                            <div ref={alert} tabIndex={-1} role="alert" className="p-message p-component p-message-error mt-0 mb-3 form-dialog-error">
                                <div className="p-message-wrapper">
                                    <span className="p-message-icon pi pi-times-circle" aria-hidden="true" />
                                    <span className="p-message-text"><b>Tallennus epäonnistui:</b> {failSentence(error)}</span>
                                </div>
                            </div>
                        )}
                        {/* shown only when the form has a required field (forms.css) */}
                        <p className="form-required-legend"><span className="form-required-star" aria-hidden="true">*</span> pakollinen kenttä</p>
                        {children}
                    </div>
                </FormDialogContext.Provider>
            </Dialog>
            <Dialog visible={asking} header="Hylätäänkö muutokset?" onHide={() => setAsking(false)} draggable={false} resizable={false}
                className="form-dialog-confirm" style={{ width: "min(440px, calc(100vw - 32px))" }}
                footer={
                    <div className="flex justify-content-end gap-2 flex-wrap">
                        <Button type="button" label="Hylkää muutokset" severity="danger" outlined onClick={close} />
                        <Button type="button" label="Jatka muokkausta" autoFocus onClick={() => setAsking(false)} />
                    </div>
                }>
                <p className="m-0">{askText}</p>
            </Dialog>
        </>
    );
};
