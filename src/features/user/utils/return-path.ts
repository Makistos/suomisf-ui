/** Pages a login or registration never returns to: the account pages themselves. */
const ACCOUNT_PAGES = ["/login", "/register", "/forgot-password", "/reset-password"];

/**
 * The page to return to after logging in or registering (`/login?paluu=…`, misc.md 1): only a path on this site, never another
 * address (`//evil.example`, `https:…`) or an account page; "/" otherwise.
 */
export const safeReturnPath = (raw: string | null | undefined) => {
    if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return "/";
    const path = raw.split(/[?#]/)[0];
    return ACCOUNT_PAGES.includes(path) ? "/" : raw;
};

/** The account page's address with the current page to return to. */
export const accountPath = (page: "/login" | "/register", from: string) => {
    const back = safeReturnPath(from);
    return back === "/" ? page : `${page}?paluu=${encodeURIComponent(back)}`;
};
