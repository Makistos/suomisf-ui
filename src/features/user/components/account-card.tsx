import "./account.css";

import { InputHTMLAttributes, ReactNode, forwardRef, useState } from "react";

/** One account task (misc.md): title, one sentence on what the page is for, the form, links to the other tasks. */
export const AccountCard = ({ title, lead, children, links, page }: {
    title: string; lead?: ReactNode; children: ReactNode; links?: ReactNode; page: string;
}) => (
    <main className="acc" data-account-page={page}>
        <section className="acc-card" aria-labelledby="acc-title">
            <h1 id="acc-title">{title}</h1>
            {lead && <p className="acc-lead">{lead}</p>}
            {children}
            {links && <div className="acc-links">{links}</div>}
        </section>
    </main>
);

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
    id: string; label: ReactNode; hint?: ReactNode; error?: string; reveal?: boolean;
};

/** A labelled field with its hint under it; an error replaces the hint. `reveal` adds Näytä / Piilota for a password. */
export const AccountField = forwardRef<HTMLInputElement, InputProps>(({ id, label, hint, error, reveal, type, ...rest }, ref) => {
    const [shown, setShown] = useState(false);
    const described = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
    return (
        <div className={`acc-field${error ? " acc-invalid" : ""}`}>
            <label htmlFor={id}>{label}</label>
            <div className="acc-input">
                <input id={id} ref={ref} type={reveal && shown ? "text" : type} aria-invalid={!!error} aria-describedby={described} {...rest} />
                {reveal && (
                    <button type="button" aria-pressed={shown} aria-label={shown ? "Piilota salasana" : "Näytä salasana"} onClick={() => setShown(s => !s)}>
                        {shown ? "Piilota" : "Näytä"}
                    </button>
                )}
            </div>
            {error ? <small id={`${id}-error`} className="acc-error">{error}</small> : hint && <small id={`${id}-hint`} className="acc-hint">{hint}</small>}
        </div>
    );
});
AccountField.displayName = "AccountField";
