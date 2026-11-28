import { useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { SubmitHandler, useForm } from "react-hook-form";

import { getCurrenUser, login } from "@services/auth-service";
import { safeReturnPath } from "../utils/return-path";
import { AccountCard, AccountField } from "./account-card";

type FormData = { username: string; password: string };

/** Kirjaudu (misc.md 1–2): returns to the page the user came from (`?paluu=`). */
export const LoginView = () => {
    const [params] = useSearchParams();
    const back = safeReturnPath(params.get("paluu"));
    // the title of the page the menu was opened on, when it passed one
    const from = (useLocation().state as { title?: string } | null)?.title;
    const form = useForm<FormData>({ defaultValues: { username: "", password: "" } });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const user = getCurrenUser();
    const errors = form.formState.errors;

    const onSubmit: SubmitHandler<FormData> = data => {
        setMessage("");
        setLoading(true);
        login(data.username, data.password).then(
            // a full load: the menu and every page read the user when they start
            () => window.location.assign(back),
            error => {
                setLoading(false);
                setMessage(error?.response?.data?.msg ?? "Kirjautuminen epäonnistui.");
            });
    };
    const registerLink = back === "/" ? "/register" : `/register?paluu=${encodeURIComponent(back)}`;

    return (
        <AccountCard page="login" title="Kirjaudu"
            lead={<>Kirjautuneena voit merkitä omistamasi ja lukemasi kirjat ja pitää muistilistaa.
                {back !== "/" && <> Kirjaudu sisään, niin palaat {from ? <>sivulle <i>{from}</i></> : "sivulle, jolta tulit"}.</>}</>}
            links={<>
                <Link to="/forgot-password">Unohtuiko salasana?</Link>
                <span>Ei tunnusta? <Link to={registerLink}>Luo tunnus</Link></span>
            </>}>
            {user && <p className="acc-done" role="status">Olet jo kirjautunut nimellä {user.name}. Voit kirjautua toisella tunnuksella.</p>}
            {message && <p className="acc-alert" role="alert">{message}</p>}
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                <AccountField id="username" label="Käyttäjätunnus" autoComplete="username" autoFocus
                    error={errors.username?.message} {...form.register("username", { required: "Anna käyttäjätunnus" })} />
                <AccountField id="password" label="Salasana" type="password" autoComplete="current-password" reveal
                    error={errors.password?.message} {...form.register("password", { required: "Anna salasana" })} />
                <button type="submit" className="acc-submit" disabled={loading}>Kirjaudu</button>
            </form>
        </AccountCard>
    );
};

export default LoginView;
