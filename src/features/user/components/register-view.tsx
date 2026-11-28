import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { SubmitHandler, useForm } from "react-hook-form";

import { register } from "@services/auth-service";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, passwordRules } from "../utils/password-rules";
import { safeReturnPath } from "../utils/return-path";
import { AccountCard, AccountField } from "./account-card";

type FormData = { username: string; email: string; password: string; password2: string };

/** Luo tunnus (misc.md 3): hints under the fields, the password rule before submitting, errors under the field. */
export const RegisterView = () => {
    const [params] = useSearchParams();
    const back = safeReturnPath(params.get("paluu"));
    const form = useForm<FormData>({ defaultValues: { username: "", email: "", password: "", password2: "" } });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const errors = form.formState.errors;

    const onSubmit: SubmitHandler<FormData> = data => {
        setMessage("");
        setLoading(true);
        register(data.username, data.password, data.email)
            .then(() => window.location.assign(back))
            .catch(error => {
                setLoading(false);
                setMessage(error?.response?.data?.msg ?? "Tunnuksen luonti epäonnistui.");
            });
    };

    return (
        <AccountCard page="register" title="Luo tunnus"
            lead="Tunnus on maksuton. Sillä voit merkitä kokoelmasi, luetut ja muistilistan; ne näkyvät kaikille profiilissasi."
            links={<span>Onko sinulla jo tunnus? <Link to={back === "/" ? "/login" : `/login?paluu=${encodeURIComponent(back)}`}>Kirjaudu</Link></span>}>
            {message && <p className="acc-alert" role="alert">{message}</p>}
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                <AccountField id="username" label="Käyttäjätunnus" autoComplete="username" autoFocus hint="Näkyy muille käyttäjille."
                    error={errors.username?.message} {...form.register("username", { required: "Käyttäjätunnus on pakollinen" })} />
                <AccountField id="email" label={<>Sähköposti <small>(valinnainen)</small></>} type="email" autoComplete="email"
                    hint="Vain salasanan palauttamiseen; ei näy muille." {...form.register("email")} />
                <AccountField id="password" label="Salasana" type="password" autoComplete="new-password" reveal
                    hint={`${PASSWORD_MIN_LENGTH}–${PASSWORD_MAX_LENGTH} merkkiä.`} error={errors.password?.message}
                    {...form.register("password", passwordRules)} />
                <AccountField id="password2" label="Salasana uudestaan" type="password" autoComplete="new-password"
                    error={errors.password2?.message} {...form.register("password2", {
                        required: "Salasana on pakollinen",
                        validate: value => value === form.getValues("password") || "Salasanat eivät täsmää",
                    })} />
                <button type="submit" className="acc-submit" disabled={loading}>Luo tunnus</button>
            </form>
        </AccountCard>
    );
};

export default RegisterView;
