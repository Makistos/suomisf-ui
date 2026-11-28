import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { SubmitHandler, useForm } from "react-hook-form";

import { resetPassword } from "@services/auth-service";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, passwordRules } from "../utils/password-rules";
import { AccountCard, AccountField } from "./account-card";

type FormData = { password: string; password2: string };

/** Aseta uusi salasana: opened from the reset link's token. */
export const ResetPasswordView = () => {
    const [params] = useSearchParams();
    const token = params.get("token") ?? "";
    const form = useForm<FormData>({ defaultValues: { password: "", password2: "" } });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [done, setDone] = useState(false);
    const errors = form.formState.errors;

    const onSubmit: SubmitHandler<FormData> = data => {
        setLoading(true);
        setMessage("");
        resetPassword(token, data.password)
            .then(() => setDone(true))
            .catch(error => setMessage(error?.response?.data?.msg ?? "Salasanan vaihto epäonnistui."))
            .finally(() => setLoading(false));
    };

    return (
        <AccountCard page="reset" title="Aseta uusi salasana" links={<Link to="/login">‹ Takaisin kirjautumiseen</Link>}>
            {!token ? (
                <p className="acc-alert" role="alert">Palautuslinkki puuttuu tai on virheellinen. <Link to="/forgot-password">Pyydä uusi linkki</Link>.</p>
            ) : done ? (
                <p className="acc-done" role="status">Salasanasi on vaihdettu. <Link to="/login">Kirjaudu sisään</Link> uudella salasanalla.</p>
            ) : (
                <>
                    {message && <p className="acc-alert" role="alert">{message}</p>}
                    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                        <AccountField id="password" label="Uusi salasana" type="password" autoComplete="new-password" autoFocus reveal
                            hint={`${PASSWORD_MIN_LENGTH}–${PASSWORD_MAX_LENGTH} merkkiä.`} error={errors.password?.message}
                            {...form.register("password", passwordRules)} />
                        <AccountField id="password2" label="Salasana uudestaan" type="password" autoComplete="new-password"
                            error={errors.password2?.message} {...form.register("password2", {
                                required: "Salasana on pakollinen",
                                validate: value => value === form.getValues("password") || "Salasanat eivät täsmää",
                            })} />
                        <button type="submit" className="acc-submit" disabled={loading}>Vaihda salasana</button>
                    </form>
                </>
            )}
        </AccountCard>
    );
};

export default ResetPasswordView;
