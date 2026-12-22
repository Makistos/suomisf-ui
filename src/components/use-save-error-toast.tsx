import { useCallback } from "react";
import { Link } from "react-router-dom";

import { isLoginExpired, LOGIN_AGAIN, LOGIN_EXPIRED, saveErrorMessage } from "./forms/form-dialog-utils";
import { useGlobalToast } from "./global-toast";
import { accountPath } from "@features/user/utils/return-path";

/** Tells why a save made outside a FormDialog failed; an expired login gets a link to log in and come back. */
export const useSaveErrorToast = () => {
    const showToast = useGlobalToast();
    return useCallback((error: unknown) => showToast({
        severity: "error",
        summary: "Tallennus epäonnistui",
        detail: isLoginExpired(error)
            // the site's link blue is hard to read on the message's pink
            ? <>{LOGIN_EXPIRED} <Link to={accountPath("/login", window.location.pathname + window.location.search)}
                style={{ color: "inherit", textDecoration: "underline" }}>{LOGIN_AGAIN}</Link>.</>
            : saveErrorMessage(error),
        life: 10000,
    }), [showToast]);
};
