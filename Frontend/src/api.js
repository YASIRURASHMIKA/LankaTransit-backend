// One place for everything related to talking to the backend.
// Every page uses apiFetch, so the token handling is written only once.

const rawUrl = import.meta.env.VITE_API_URL;

// Local development: VITE_API_URL comes from .env.development (http://localhost:3001).
// Docker build: VITE_API_URL is "/" so the browser calls the same address that served
// the page, and nginx forwards /api to the backend container.
export const API_URL = (rawUrl === undefined ? "http://localhost:3001" : rawUrl)
    .replace(/\/+$/, "");

const TOKEN_KEY = "token";
export const AUTH_EXPIRED_EVENT = "auth:expired";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// Reads the expiry time inside the JWT. This is only a convenience so we do not
// send a request that we already know will fail. The BACKEND is still the real judge.
export const isTokenExpired = (token) => {
    try {
        const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        const { exp } = JSON.parse(atob(payload));
        return !exp || exp * 1000 <= Date.now();
    } catch {
        return true;
    }
};

export class ApiError extends Error {
    constructor(message, status, data) {
        super(message);
        this.status = status;
        this.data = data;
    }
}

export async function apiFetch(path, { method = "GET", body, auth = true } = {}) {
    const headers = {};
    const token = getToken();

    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (auth && token) headers.Authorization = `Bearer ${token}`;

    let response;

    try {
        response = await fetch(`${API_URL}${path}`, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined
        });
    } catch {
        throw new ApiError("Unable to connect to the server.", 0, null);
    }

    let data = null;

    try {
        data = await response.json();
    } catch {
        // the response had no JSON body
    }

    if (!response.ok) {
        // A 401 while we were sending a token means the session is no longer valid.
        if (response.status === 401 && auth && token) {
            clearToken();
            window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
        }

        throw new ApiError(
            data?.message || `Request failed (${response.status})`,
            response.status,
            data
        );
    }

    return data;
}
