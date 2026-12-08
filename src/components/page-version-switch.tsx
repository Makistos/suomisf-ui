import { ReactNode, Suspense, useCallback, useEffect, useState } from "react";
import { ProgressSpinner } from "primereact/progressspinner";

import { getCurrenUser } from "@services/auth-service";
import { isAdmin } from "@features/user";
import {
    isPageVersionHotkey, readPageVersion, writePageVersion, type PageVersion,
} from "@utils/page-version";

const storage = () => {
    try { return window.localStorage; } catch { return null; }
};

interface PageVersionSwitchProps {
    /** localStorage key of this page type's choice. */
    storageKey: string;
    current: ReactNode;
    /** The new page, everyone's default; lazy-load it. */
    next: ReactNode;
}

/**
 * A page with two versions. Everyone sees the new page (the default since
 * 2026-12-08); an admin can switch to the old one with Shift+U, and the
 * choice stays in this browser until switched back. There is no button.
 */
export const PageVersionSwitch = ({ storageKey, current, next }: PageVersionSwitchProps) => {
    const admin = isAdmin(getCurrenUser());
    const [version, setVersion] = useState<PageVersion>(() => readPageVersion(storage(), storageKey));
    const showNew = !admin || version === "uusi";

    const toggle = useCallback(() => setVersion(v => {
        const nextVersion: PageVersion = v === "uusi" ? "vanha" : "uusi";
        writePageVersion(storage(), storageKey, nextVersion);
        return nextVersion;
    }), [storageKey]);

    useEffect(() => {
        if (!admin) return;
        const onKey = (e: KeyboardEvent) => {
            if (!isPageVersionHotkey(e)) return;
            e.preventDefault();
            toggle();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [admin, toggle]);

    return (
        <>
            {showNew ? (
                <Suspense fallback={<div className="flex justify-content-center p-5"><ProgressSpinner /></div>}>
                    {next}
                </Suspense>
            ) : current}
        </>
    );
};
