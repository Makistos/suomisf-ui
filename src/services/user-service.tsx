import axios from "axios";

import { User } from "../features/user/types";
import authHeader from "./auth-header";
import { shouldUseNewApi } from "../config/api-routing";

const baseURL = import.meta.env.VITE_API_URL;
const newBaseURL = import.meta.env.VITE_NEW_API_URL;

// Re-export for convenience
export { shouldUseNewApi };

interface cbType {
    (data: any): any;
}

export interface HttpStatusResponse {
    response: string,
    status: number
}

export const getPublicContent = (url: string, newApi = false) => {
    const base = newApi ? newBaseURL : baseURL;
    return axios.get(base + url);
};

export const getUserContent = (url: string, newApi = false) => {
    const base = newApi ? newBaseURL : baseURL;
    return axios.get(base + url, { headers: authHeader() });
}

export const getApiContent = (url: string, user: User | null, newApi?: boolean) => {
    // If newApi is not explicitly specified, use the automatic routing logic
    const useNewApi = newApi !== undefined ? newApi : shouldUseNewApi(url, 'GET');

    if (user === undefined || user === null) {
        return getPublicContent(url, useNewApi);
    } else {
        return getUserContent(url, useNewApi);
    }
}

/**
 * A failed call for the caller and the log: the server's answer and status only. Axios' error also holds the request, with
 * the login token and the data sent.
 */
const failure = (err: any, call: string): HttpStatusResponse => {
    const data = err?.response?.data;
    const status: number = err?.response?.status ?? 0;
    console.log(`${call} failed: ${status || "no answer"} ${data?.msg ?? err?.message ?? ""}`.trim());
    return { response: err?.response ? JSON.stringify({ data, status }) : "{}", status };
};

const postContent = async (url: string, dataOut: any, callback: cbType | null, user: User | null, newApi?: boolean): Promise<HttpStatusResponse> => {
    // If newApi is not explicitly specified, use the automatic routing logic
    const useNewApi = newApi !== undefined ? newApi : shouldUseNewApi(url, 'POST');
    const addr = (useNewApi ? newBaseURL : baseURL) + url;
    try {
        const response = await axios.post(addr, dataOut, { headers: authHeader() });
        const retval: HttpStatusResponse = {
            response: response.data,
            status: response.status
        }
        if (response.status === 201 || response.status === 200) {
            return retval;
        } else {
            throw new Error(response.data);
        }
    } catch (err: any) {
        return Promise.reject(failure(err, `POST ${url}`));
    }
}

export const putContent = async (url: string, data: any, user: User | null, newApi?: boolean): Promise<HttpStatusResponse> => {
    // If newApi is not explicitly specified, use the automatic routing logic
    const useNewApi = newApi !== undefined ? newApi : shouldUseNewApi(url, 'PUT');
    const addr = (useNewApi ? newBaseURL : baseURL) + url;
    try {
        const response = await axios.put(addr, data, { headers: authHeader() });
        const retval: HttpStatusResponse = {
            response: response.data,
            status: response.status
        }
        if (response.status === 200 || response.status === 201) {
            return retval;
        } else {
            throw new Error(response.data);
        }
    } catch (err: any) {
        return Promise.reject(failure(err, `PUT ${url}`));
    }
}

export const deleteApiContent = async (url: string, newApi?: boolean): Promise<HttpStatusResponse> => {
    // If newApi is not explicitly specified, use the automatic routing logic
    const useNewApi = newApi !== undefined ? newApi : shouldUseNewApi(url, 'DELETE');
    const addr = (useNewApi ? newBaseURL : baseURL) + url;
    try {
        const response = await axios.delete(addr, { headers: authHeader() });
        const retval: HttpStatusResponse = {
            response: response.data,
            status: response.status
        }
        if (response.status === 200) {
            return retval;
        } else {
            throw new Error(response.data);
        }
    } catch (err: any) {
        // a failed delete resolves, with the server's message as it is: the pages show it
        return { ...failure(err, `DELETE ${url}`), response: err.response?.data?.msg ?? "" };
    }
}

export const postApiContent = (url: string, data: any, user: User | null, newApi?: boolean) => {
    return postContent(url, data, null, user, newApi)
}

export const putApiContent = (url: string, data: any, user: User | null, newApi?: boolean) => {
    return putContent(url, data, user, newApi);
}