import "./user-new.css";

import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import { sortUsers, UserFilter, UserRow } from "./user-state";

const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");
/** "–" for an empty count (users-admin.md: zeros filled the table). */
const count = (v: number) => (v > 0 ? n(v) : <span className="usr-dim">–</span>);
const FILTERS: { value: UserFilter; label: string }[] = [
    { value: "kaikki", label: "Kaikki" }, { value: "yllapitajat", label: "Ylläpitäjät" }, { value: "kokoelma", label: "Kokoelma luetteloitu" },
];

/** The user list in the identity style, under trial for admins (users-admin.md). */
export const UsersPageNew = () => {
    const [params, setParams] = useSearchParams();
    const haku = params.get("haku") ?? "";
    const rajaus = (FILTERS.some(f => f.value === params.get("rajaus")) ? params.get("rajaus") : "kaikki") as UserFilter;
    const set = (key: string, value: string, replace = false) => {
        const p = new URLSearchParams(window.location.search);
        if (value && !(key === "rajaus" && value === "kaikki")) p.set(key, value); else p.delete(key);
        setParams(p, { replace });
    };
    const { data, isError, refetch } = useQuery<UserRow[]>({
        queryKey: ["users"], queryFn: async () => (await getApiContent("users", getCurrenUser())).data,
    });
    useEffect(() => { document.title = "Käyttäjät"; }, []);
    const all = data ?? [];
    const rows = sortUsers(all, haku, rajaus);
    const collectors = all.filter(u => u.owned > 0).length;

    return (
        <main className="usr" data-users-page="uusi">
            <header className="usr-head">
                <h1>Käyttäjät</h1>
                <p className="usr-lead">{data ? `${n(all.length)} käyttäjää, joista ${n(collectors)} on luetteloinut kokoelmansa.` : "Sivuston käyttäjät."}</p>
            </header>
            <div className="usr-filters" role="search" aria-label="Rajaa käyttäjiä">
                <label className="usr-search">Nimi
                    <input type="search" value={haku} autoComplete="off" placeholder="Hae nimellä" onChange={e => set("haku", e.target.value, true)} />
                </label>
                <div className="usr-chips" role="group" aria-label="Rajaus">
                    {FILTERS.map(f => <button key={f.value} type="button" className="usr-chip" aria-pressed={rajaus === f.value} onClick={() => set("rajaus", f.value)}>{f.label}</button>)}
                </div>
            </div>
            <div className="usr-rhead"><p role="status">{data ? <b>{n(rows.length)} käyttäjää</b> : "Haetaan…"}</p></div>
            {isError ? (
                <div className="usr-err" role="alert">Käyttäjiä ei saatu haettua.<button type="button" onClick={() => refetch()}>Yritä uudelleen</button></div>
            ) : data && (
                <table className="usr-table">
                    <thead><tr><th>Nimi</th><th className="usr-n">Kokoelma</th><th className="usr-n">Muistilista</th><th className="usr-n">Luetut</th></tr></thead>
                    <tbody>{rows.map(u => (
                        <tr key={u.id}>
                            <td className="usr-book">
                                {/* a user without a real name ("?") still has a page */}
                                <Link to={`/users/${u.id}`}>{u.name.trim() && u.name !== "?" ? u.name : `nimetön käyttäjä (id ${u.id})`}</Link>
                                {u.is_admin && <span className="usr-role">Ylläpitäjä</span>}
                            </td>
                            <td className="usr-n"><span className="usr-label">Kokoelma </span>{count(u.owned)}</td>
                            <td className="usr-n"><span className="usr-label">Muistilista </span>{count(u.wishlist)}</td>
                            <td className="usr-n"><span className="usr-label">Luetut </span>{count(u.read)}</td>
                        </tr>
                    ))}</tbody>
                </table>
            )}
        </main>
    );
};
