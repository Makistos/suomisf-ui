import { createContext, ReactNode, useCallback, useContext, useDebugValue, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Dialog, DialogProps } from "primereact/dialog";
import { Button } from "primereact/button";
import { classNames } from "primereact/utils";
import { UseFormReturn } from "react-hook-form";

import { useGlobalToast } from "@components/global-toast";

import { changesMessage, dirtyFieldNames, failSentence, FIELD_LABELS } from "./form-dialog-utils";
import "./forms.css";

/**
 * What a form inside a FormDialog tells it (docs/ui-redesign/pages/forms.md, steps 1 and 5): its unsaved fields, so closing asks
 * first and the footer names them, and a failed save, shown in the dialog instead of closing it.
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
    /** The changed fields by name for the footer's line ("2 muutosta tallentamatta: Muuta, Asiasanat"). */
    showChanges: (fields: string[]) => void;
    /** Closes as × does: asks first when something is unsaved (Peruuta). */
    requestClose: () => void;
    /** The dialog's footer, where SaveButton puts Peruuta and Tallenna so they stay in view. */
    footer: HTMLElement | null;
    /** The footer's line: the unsaved fields by the names the admin sees. */
    summary: string[];
    /** A save is on its way: if the host then closes the dialog, the save went through and `done` is shown ("Tallennettu"). */
    saveStarted: (done: string) => void;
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
    const key = isDirty ? dirtyFieldNames(dirtyFields as Record<string, unknown>).join(",") : "";
    useEffect(() => {
        if (!dialog) return;
        dialog.clearError();
        return dialog.register(() => (methods.formState.isDirty
            ? dirtyFieldNames(methods.formState.dirtyFields as Record<string, unknown>) : []));
    }, [dialog, methods]);
    // the footer's line follows the changes as they happen
    useEffect(() => { dialog?.showChanges(key ? key.split(",") : []); }, [dialog, key]);
    return dialog;
};

const n = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/**
 * The save button of a form: disabled while its request is on its way, so one click is one save. A dialog that isn't a <form> (the
 * pickers) gives `onClick`. Inside a FormDialog it goes to the dialog's footer with Peruuta and the unsaved fields, so it stays in view
 * (step 5); a visually hidden submit button stays in the form, so Enter in a field still saves.
 */
export const SaveButton = ({ saving, disabled, adds, label, done: doneText, className = "w-full justify-content-center", onClick }: {
    saving: boolean; disabled?: boolean;
    /** A new record, by its noun: "teos" makes the button "Lisää teos" and the note after the save "Teos lisätty". */
    adds?: string;
    /** The note after the save instead of "Tallennettu"; "" for none (a host that shows its own, e.g. Palaute). */
    done?: string;
    label?: string; className?: string; onClick?: () => void;
}) => {
    const dialog = useFormDialog();
    const anchor = useRef<HTMLSpanElement>(null);
    const text = saving ? "Tallennetaan…" : label ?? (adds ? `Lisää ${adds}` : "Tallenna");
    const done = doneText ?? (adds ? `${adds[0].toUpperCase()}${adds.slice(1)} lisätty` : "Tallennettu");
    useEffect(() => { if (saving) dialog?.saveStarted(done); }, [saving, done, dialog]);
    if (!dialog?.footer) {
        return (
            <Button type={onClick ? "button" : "submit"} onClick={onClick} disabled={disabled || saving} aria-busy={saving} className={className}>
                {text}
            </Button>
        );
    }
    // the form is found when the button is clicked: the footer is outside it
    const submit = () => (onClick ? onClick() : anchor.current?.closest("form")?.requestSubmit());
    const { summary } = dialog;
    return (
        <>
            <span ref={anchor} hidden />
            {!onClick && <button type="submit" className="p-hidden-accessible" tabIndex={-1} aria-hidden="true" disabled={disabled || saving} />}
            {createPortal(
                <>
                    <span className="form-dialog-status" aria-live="polite">
                        {summary.length > 0
                            ? <><b>{n(summary.length, "muutos", "muutosta")}</b> tallentamatta: {summary.join(", ")}</>
                            : "Ei tallentamattomia muutoksia"}
                    </span>
                    <Button type="button" label="Peruuta" outlined className="form-dialog-cancel" onClick={dialog.requestClose} disabled={saving} />
                    <Button type="button" onClick={submit} disabled={disabled || saving} aria-busy={saving} className="form-dialog-save">
                        {text}
                    </Button>
                </>,
                dialog.footer,
            )}
        </>
    );
};

/**
 * Tells the surrounding FormDialog what is unsaved, for a dialog whose state isn't a react-hook-form form (the pickers, the prices
 * dialog). `changes` is asked at the moment of closing, so it always sees the latest state.
 */
export const DialogChanges = ({ changes }: { changes: () => string[] }) => {
    const dialog = useFormDialog();
    const latest = useRef(changes);
    useEffect(() => {
        latest.current = changes;
        dialog?.showChanges(changes());
    });
    useEffect(() => {
        if (!dialog) return;
        dialog.clearError();
        return dialog.register(() => latest.current());
    }, [dialog]);
    return null;
};

/**
 * PrimeReact's Dialog for a form: closing it (Esc, ×, Peruuta) with unsaved changes asks first and names them; a failed save is shown
 * at the top of the dialog; the footer keeps Peruuta and Tallenna in view and names what is unsaved. A successful save closes it as
 * before, through the host's own callback. `wide` for the prices dialog's table.
 */
export const FormDialog = ({ onHide, children, visible, error: shownError, className, wide, ...rest }: DialogProps & {
    children?: ReactNode;
    /** A failure to show, for a dialog that keeps its state above the dialog (the prices dialog); forms use the context's fail. */
    error?: string | null;
    wide?: boolean;
}) => {
    const [ownError, setError] = useState<string | null>(null);
    const error = shownError ?? ownError;
    const showToast = useGlobalToast();
    // the note for a save on its way; cleared when it fails or the admin closes the dialog
    const pending = useRef<string | null>(null);
    // each form inside tells its changed fields when asked
    const sources = useRef(new Set<() => string[]>());
    const [asking, setAsking] = useState(false);
    const [askText, setAskText] = useState("");
    const [footer, setFooter] = useState<HTMLDivElement | null>(null);
    const [summary, setSummary] = useState<string[]>([]);
    const body = useRef<HTMLDivElement>(null);
    const alert = useRef<HTMLDivElement>(null);

    const register = useCallback((changes: () => string[]) => {
        sources.current.add(changes);
        return () => { sources.current.delete(changes); };
    }, []);
    const changedFields = () => [...sources.current].flatMap(changes => changes());
    const fail = useCallback((message: string) => { pending.current = null; setError(message); }, []);
    const saveStarted = useCallback((done: string) => { pending.current = done; }, []);
    const clearError = useCallback(() => setError(null), []);

    // the changed fields by the names the admin sees, in the form's order: the field's own label, else a known name (those last)
    const labels = useCallback((changes: string[]) => {
        const all = [...(body.current?.querySelectorAll<HTMLLabelElement>("label[for]") ?? [])];
        return changes
            .map(name => {
                const at = all.findIndex(l => l.htmlFor === name);
                const label = at >= 0 ? all[at].textContent?.replace(/\*/g, "").trim() : "";
                return { label: label || FIELD_LABELS[name] || name, at: at >= 0 ? at : all.length };
            })
            .sort((a, b) => a.at - b.at)
            .map(l => l.label);
    }, []);
    const showChanges = useCallback((fields: string[]) => {
        const next = labels(fields);
        setSummary(prev => (prev.join("|") === next.join("|") ? prev : next));
    }, [labels]);

    const close = () => {
        pending.current = null;
        setAsking(false);
        setError(null);
        setSummary([]);
        onHide();
    };
    const requestClose = () => {
        // PrimeReact also calls onHide when its close animation ends; by then the host has closed the dialog itself (after a
        // successful save, say), so only a close the admin asked for (Esc, ×, Peruuta) while it is still open is checked for changes
        const changes = visible ? changedFields() : [];
        if (changes.length === 0) { close(); return; }
        setAskText(changesMessage(labels(changes)));
        setAsking(true);
    };
    // the latest requestClose for the footer's Peruuta, without making the context change on every render
    const closeRef = useRef(requestClose);
    useEffect(() => { closeRef.current = requestClose; });
    const askClose = useCallback(() => closeRef.current(), []);

    const api = useMemo<FormDialogApi>(() => ({ register, fail, clearError, showChanges, requestClose: askClose, footer, summary, saveStarted }),
        [register, fail, clearError, showChanges, askClose, footer, summary, saveStarted]);

    // the host closes the dialog itself only after a save went through: say so (the app's toast, so it outlives the dialog). Some
    // hosts render the dialog only while it is open, so its going away counts the same.
    const wasVisible = useRef(visible);
    useEffect(() => {
        if (wasVisible.current && !visible && pending.current) showToast({ severity: "success", summary: pending.current, life: 3000 });
        if (!visible) pending.current = null;
        wasVisible.current = visible;
    }, [visible, showToast]);
    useEffect(() => () => {
        if (pending.current) showToast({ severity: "success", summary: pending.current, life: 3000 });
    }, [showToast]);

    // a failed save: the message into view and focus, so it is read out
    useEffect(() => {
        if (!error) return;
        const content = body.current?.closest(".p-dialog-content");
        if (content) content.scrollTop = 0;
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

    return (
        <>
            <Dialog {...rest} className={classNames("form-dialog", { "form-dialog-wide": wide }, className)} visible={visible} onHide={requestClose}
                footer={<div ref={setFooter} className="form-dialog-footer" />}>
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
                className="form-dialog form-dialog-confirm"
                footer={
                    <div className="flex justify-content-end gap-2 flex-wrap">
                        <Button type="button" label="Hylkää muutokset" severity="danger" outlined className="form-dialog-discard" onClick={close} />
                        <Button type="button" label="Jatka muokkausta" autoFocus className="form-dialog-save" onClick={() => setAsking(false)} />
                    </div>
                }>
                <p className="m-0">{askText}</p>
            </Dialog>
        </>
    );
};
