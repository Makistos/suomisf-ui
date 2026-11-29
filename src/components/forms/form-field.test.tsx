// @vitest-environment jsdom
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { afterEach, describe, expect, it } from "vitest";

import { button, byText, cleanup, click, render, waitFor } from "../../test-utils/render";
import { FormInputText } from "./field/form-input-text";
import { FormDropdown } from "./field/form-dropdown";
import { FormChoiceChips } from "./field/form-choice-chips";
import { EditorToolbar } from "./field/form-editor";
import { FormCell, FormField, FormRow, FormRows, FormSection } from "./form-field";

afterEach(() => cleanup());

const TextForm = ({ hint }: { hint?: string }) => {
    const methods = useForm({ defaultValues: { title: "" } });
    return (
        <form onSubmit={methods.handleSubmit(() => undefined)}>
            <FormInputText name="title" methods={methods} label=" Nimeke" rules={{ required: "Pakollinen kenttä" }} hint={hint} />
            <button type="submit">Tallenna</button>
        </form>
    );
};

describe("FormField and the text field", () => {
    it("puts the label above, tied to the input, marks a required field, and describes the input by its hint", () => {
        const root = render(<TextForm hint="Suomenkielinen nimi" />);
        const label = root.querySelector('label[for="title"]')!;
        expect(label.textContent).toBe("Nimeke *");
        expect(label.compareDocumentPosition(root.querySelector("#title")!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        const input = root.querySelector<HTMLInputElement>("#title")!;
        expect(input.getAttribute("aria-required")).toBe("true");
        expect(input.getAttribute("aria-describedby")).toBe("title-hint");
        expect(byText("Suomenkielinen nimi")).toHaveLength(1);
    });

    it("keeps no empty line for an error, and the error replaces the hint", async () => {
        const root = render(<TextForm hint="Suomenkielinen nimi" />);
        click(button("Tallenna"));
        await waitFor(() => expect(byText("Pakollinen kenttä")).toHaveLength(1));
        const input = root.querySelector<HTMLInputElement>("#title")!;
        expect(input.getAttribute("aria-describedby")).toBe("title-error");
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(byText("Suomenkielinen nimi")).toHaveLength(0);
        cleanup();
        const plain = render(<TextForm />);
        expect(plain.querySelectorAll("small")).toHaveLength(0);
    });

    it("names a group of controls by its label", () => {
        const root = render(<FormField id="genres" label="Genret" group><button type="button">SF</button></FormField>);
        const group = root.querySelector('[role="group"]')!;
        expect(group.getAttribute("aria-labelledby")).toBe("genres-label");
        expect(root.querySelector("#genres-label")!.textContent).toBe("Genret");
    });

    it("gives a section its heading", () => {
        const root = render(<FormSection id="perus" title="Perustiedot"><p>x</p></FormSection>);
        expect(root.querySelector("section")!.getAttribute("aria-labelledby")).toBe("perus-title");
        expect(root.querySelector("h3")!.textContent).toBe("Perustiedot");
    });
});

describe("FormDropdown", () => {
    it("has a visible label pointing at the dropdown (it used to have none)", () => {
        const Form = () => {
            const methods = useForm({ defaultValues: { work_type: null } });
            return <FormDropdown name="work_type" methods={methods} label="Tyyppi" options={[{ id: 1, name: "Romaani" }]} rules={{ required: "x" }} />;
        };
        const root = render(<Form />);
        expect(root.querySelector('label[for="work_type"]')!.textContent).toBe("Tyyppi *");
        expect(root.querySelector("#work_type")).not.toBeNull();
    });
});

describe("FormRows", () => {
    const Rows = ({ min = 0 }: { min?: number }) => {
        const [rows, setRows] = useState(["Herbert, Frank"]);
        return (
            <FormRows id="who" label="Tekijät" columns={["Henkilö", "Rooli"]} template="1fr 1fr" addLabel="Lisää tekijä"
                onAdd={() => setRows(r => [...r, ""])} empty={rows.length === 0}>
                {rows.map((name, i) => (
                    <FormRow key={i} removeLabel={`Poista tekijä ${name || i + 1}`} canRemove={rows.length > min}
                        onRemove={() => setRows(r => r.filter((_, j) => j !== i))}>
                        <FormCell label="Henkilö"><input aria-label="Henkilö" defaultValue={name} /></FormCell>
                        <FormCell label="Rooli"><input aria-label="Rooli" /></FormCell>
                    </FormRow>
                ))}
            </FormRows>
        );
    };

    it("shows the column names, a named delete button per row and one add button", () => {
        const root = render(<Rows />);
        expect([...root.querySelectorAll(".form-rows-head span")].map(s => s.textContent)).toEqual(["Henkilö", "Rooli", ""]);
        expect(button("Poista tekijä Herbert, Frank")).not.toBeNull();
        click(button("Lisää tekijä"));
        expect(root.querySelectorAll(".form-rows-row")).toHaveLength(2);
        expect(button("Poista tekijä 2")).not.toBeNull();
        click(button("Poista tekijä Herbert, Frank"));
        click(button("Poista tekijä 1"));
        expect(root.querySelectorAll(".form-rows-row")).toHaveLength(0);
        // no column names without rows; adding still works
        expect(root.querySelector(".form-rows-head")).toBeNull();
        expect(button("Lisää tekijä")).not.toBeNull();
    });

    it("keeps the last row when it may not be removed", () => {
        render(<Rows min={1} />);
        expect(button("Poista tekijä Herbert, Frank")!.disabled).toBe(true);
    });
});

describe("FormChoiceChips", () => {
    const types = [{ id: 1, name: "Romaani" }, { id: 2, name: "Kokoelma" }];
    const Chips = ({ multiple, onValue }: { multiple?: boolean; onValue: (v: unknown) => void }) => {
        const methods = useForm({ defaultValues: { kind: multiple ? [] : types[0] } });
        onValue(useWatch({ control: methods.control, name: "kind" }));
        return <FormChoiceChips name="kind" methods={methods} label="Tyyppi" options={types} multiple={multiple}
            rules={multiple ? undefined : { required: "x" }} />;
    };
    const chip = (name: string) => byText(name).map(el => el.closest('[role="button"], button, .p-button')).find(Boolean) as HTMLElement;

    it("a required single choice changes but can't be emptied by clicking it again", () => {
        let value: unknown;
        render(<Chips onValue={v => { value = v; }} />);
        click(chip("Kokoelma"));
        expect(value).toEqual(types[1]);
        click(chip("Kokoelma"));
        expect(value).toEqual(types[1]);
    });

    it("several choices toggle on and off", () => {
        let value: unknown;
        render(<Chips multiple onValue={v => { value = v; }} />);
        click(chip("Romaani"));
        click(chip("Kokoelma"));
        expect(value).toEqual(types);
        click(chip("Romaani"));
        expect(value).toEqual([types[1]]);
    });
});

describe("the description editor's toolbar", () => {
    it("has only the formats the texts use, with Finnish names", () => {
        const root = render(<EditorToolbar />);
        expect([...root.querySelectorAll("button")].map(b => b.getAttribute("aria-label")))
            .toEqual(["Lihavointi", "Kursiivi", "Linkki", "Luettelo", "Numeroitu luettelo", "Poista muotoilu"]);
        expect(root.querySelector(".ql-image, .ql-code-block, .ql-color, .ql-background, .ql-font, .ql-header")).toBeNull();
    });
});
