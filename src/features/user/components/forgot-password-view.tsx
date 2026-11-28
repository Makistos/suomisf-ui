import { useState } from "react";
import { Link } from "react-router-dom";
import { SubmitHandler, useForm } from "react-hook-form";

import { forgotPassword } from "@services/auth-service";
import { AccountCard, AccountField } from "./account-card";

/** Unohtunut salasana (misc.md 4): the same neutral reply whether or not the address has an account. */
export const ForgotPasswordView = () => {
    const form = useForm<{ email: string }>({ defaultValues: { email: "" } });
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);

    const onSubmit: SubmitHandler<{ email: string }> = data => {
        setLoading(true);
        // The backend always answers 200, so the reply never tells whether the address is registered.
        forgotPassword(data.email)
            .catch(() => { /* intentionally opaque */ })
            .finally(() => { setLoading(false); setDone(true); });
    };

    return (
        <AccountCard page="forgot" title="Unohtunut salasana"
            lead="Lähetämme palautuslinkin tunnukseen liitettyyn sähköpostiin."
            links={<Link to="/login">‹ Takaisin kirjautumiseen</Link>}>
            {done ? (
                <p className="acc-done" role="status">
                    Jos antamallasi sähköpostiosoitteella on tunnus, lähetimme siihen palautuslinkin. Linkki on voimassa tunnin.
                </p>
            ) : (
                <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                    <AccountField id="email" label="Sähköposti" type="email" autoComplete="email" autoFocus
                        error={form.formState.errors.email?.message} {...form.register("email", { required: "Anna sähköpostiosoite" })} />
                    <button type="submit" className="acc-submit" disabled={loading}>Lähetä palautuslinkki</button>
                </form>
            )}
            <p className="acc-note">Eikö tunnukseen ole liitetty sähköpostia? Ota yhteyttä: yp (at) sf-bibliografia.fi.</p>
        </AccountCard>
    );
};

export default ForgotPasswordView;
