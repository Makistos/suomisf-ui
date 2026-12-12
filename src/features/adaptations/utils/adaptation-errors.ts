/** postApiContent rejects with { response: the server's answer as JSON text, status }: its data.msg is the reason. */
export const errorText = (e: unknown) => {
    try {
        const msg = JSON.parse((e as { response: string }).response)?.data?.msg;
        if (typeof msg === "string" && msg) return msg;
    } catch { /* not JSON: the general message */ }
    return "Haku epäonnistui. Yritä uudelleen.";
};
