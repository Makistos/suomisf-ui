// @vitest-environment jsdom
import { act, useState } from "react";
import { useForm } from "react-hook-form";
import { afterEach, describe, expect, it } from "vitest";

import { GlobalToastProvider } from "@components/global-toast";
import { button, cleanup, click, render, waitFor } from "../../test-utils/render";
import { FormInputText } from "./field/form-input-text";
import { FormDialog, SaveButton, useFormChanges } from "./form-dialog";

afterEach(() => cleanup());

// A form as the real ones are: react-hook-form, useFormChanges, SaveButton; the save resolves or fails after a moment.
const Form = ({ fail, adds, onDone }: { fail?: boolean; adds?: string; onDone?: () => void }) => {
    const methods = useForm({ defaultValues: { title: "" } });
    const dialog = useFormChanges(methods);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(0);
    const submit = async () => {
        setSaving(true);
        await new Promise(resolve => setTimeout(resolve, 20));
        setSaving(false);
        setSaved(n => n + 1);
        if (fail) dialog?.fail("testivirhe");
        else onDone?.();
    };
    return (
        <form onSubmit={methods.handleSubmit(submit)} data-saved={saved}>
            <FormInputText name="title" methods={methods} label="Nimeke" />
            <SaveButton saving={saving} adds={adds} />
        </form>
    );
};

const Host = ({ fail, adds }: { fail?: boolean; adds?: string }) => {
    const [open, setOpen] = useState(true);
    return (
        <GlobalToastProvider>
            <FormDialog visible={open} onHide={() => setOpen(false)} header="Muokkaa">
                <Form fail={fail} adds={adds} onDone={() => setOpen(false)} />
            </FormDialog>
        </GlobalToastProvider>
    );
};

const type = (input: HTMLInputElement, value: string) => act(() => {
    // React tracks the value itself; set it through the native setter so onChange fires
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
});
const footer = () => document.querySelector(".form-dialog-footer") as HTMLElement;

describe("SaveButton", () => {
    it("outside a dialog is the form's own submit button; a new record says what it adds", () => {
        const root = render(<Form adds="teos" />);
        const save = button("Lisää teos", root)!;
        expect(save.getAttribute("type")).toBe("submit");
        expect(save.closest("form")).not.toBeNull();
    });

    it("in a FormDialog goes to the footer with Peruuta; the form keeps only a hidden submit for Enter", async () => {
        render(<Host />);
        await waitFor(() => expect(button("Tallenna", footer())).toBeTruthy());
        expect(button("Peruuta", footer())).toBeTruthy();
        const hidden = document.querySelector("form button[type=submit]")!;
        expect(hidden.getAttribute("aria-hidden")).toBe("true");
        expect(hidden.textContent).toBe("");
    });

    it("names the unsaved fields in the footer as they change", async () => {
        render(<Host />);
        await waitFor(() => expect(footer().textContent).toContain("Ei tallentamattomia muutoksia"));
        type(document.querySelector("#title") as HTMLInputElement, "Dyynin messias");
        await waitFor(() => expect(footer().textContent).toContain("1 muutos tallentamatta: Nimeke"));
        expect(document.querySelector(".form-field-changed")).not.toBeNull();
        type(document.querySelector("#title") as HTMLInputElement, "");
        await waitFor(() => expect(footer().textContent).toContain("Ei tallentamattomia muutoksia"));
        expect(document.querySelector(".form-field-changed")).toBeNull();
    });

    it("the footer's Tallenna submits the form; when the host then closes the dialog, the app's toast says it", async () => {
        render(<Host adds="teos" />);
        await waitFor(() => expect(button("Lisää teos", footer())).toBeTruthy());
        type(document.querySelector("#title") as HTMLInputElement, "Uusi");
        click(button("Lisää teos", footer()));
        await waitFor(() => expect(document.body.textContent).toContain("Teos lisätty"));
    });

    it("a failed save stays in the dialog and says nothing was saved", async () => {
        render(<Host fail />);
        await waitFor(() => expect(button("Tallenna", footer())).toBeTruthy());
        click(button("Tallenna", footer()));
        await waitFor(() => expect(document.querySelector("form")!.getAttribute("data-saved")).toBe("1"));
        await waitFor(() => expect(document.querySelector('[role="alert"]')!.textContent).toContain("testivirhe"));
        expect(document.body.textContent).not.toContain("Tallennettu");
    });
});
