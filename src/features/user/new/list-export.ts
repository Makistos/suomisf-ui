/** The owner's list downloads (Lataa CSV, Lataa PDF): the whole list, from the profile's endpoints. */
export const listUrl = (userId: string, list: string) =>
    list === "read" ? `works/read/${userId}` : list === "wishlist" ? `editions/wishlist/${userId}` : `editions/owned/${userId}`;

/** Field and Finnish heading of each downloaded column; the CSV's header row is the fields. */
export const listColumns = (list: string): [string, string][] => list === "read"
    ? [["author_str", "Tekijä"], ["title", "Nimi"], ["pubyear", "Vuosi"], ["opinion", "Mielipide"], ["description", "Huomautus"]]
    : [["author_str", "Tekijä"], ["title", "Nimi"], ["publisher_name", "Kustantaja"], ["pubyear", "Vuosi"], ["version", "Laitos"],
        ["editionnum", "Painos"], ["condition_name", "Kunto"], ["best_price", "Hinta"], ["description", "Huomautus"]];

export const OPINION_LABEL: Record<string, string> = { "1": "Pidin", "0": "Ihan ok", "-1": "En pitänyt" };

export const download = (blob: Blob, name: string) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
};
