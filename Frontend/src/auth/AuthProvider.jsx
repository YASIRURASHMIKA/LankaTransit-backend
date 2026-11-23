import { useCallback, useEffect, useState } from "react";
import {
    apiFetch,
    getToken,
    setToken,
    clearToken,
    isTokenExpired,
    AUTH_EXPIRED_EVENT
} from "../api";
import { AuthContext } from "./AuthContext";

// Is there a saved token that has not expired yet?
const hasUsableToken = () => {
    const token = getToken();

    if (!token) return false;

    if (isTokenExpired(token)) {
        clearToken();
        return false;
    }

    return true;
};

// Loads the logged-in user ONCE and shares it with every page,
// so Dashboard, Profile and the other pages do not each call /profile again.
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(hasUsableToken);
    const [error, setError] = useState("");
    const [sessionExpired, setSessionExpired] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!getToken()) return;

        let cancelled = false;

        apiFetch("/api/auth/profile")
            .then((data) => {
                if (!cancelled) setUser(data.user);
            })
            .catch((err) => {
                // 401 is handled by the "auth:expired" listener below.
                // Other errors (server down) keep the token so the user can retry.
                if (!cancelled && err.status !== 401) setError(err.message);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [attempt]);

    // Any request that gets a 401 ends the session everywhere.
    useEffect(() => {
        const onExpired = () => {
            setUser(null);
            setSessionExpired(true);
            setLoading(false);
        };

        window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
        return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
    }, []);

    const login = useCallback((token, loggedInUser) => {
        setToken(token);
        setUser(loggedInUser);
        setError("");
        setSessionExpired(false);
        setLoading(false);
    }, []);

    const logout = useCallback(() => {
        clearToken();
        setUser(null);
        setSessionExpired(false);
    }, []);

    const retry = useCallback(() => {
        setError("");
        setLoading(true);
        setAttempt((n) => n + 1);
    }, []);

    const value = { user, setUser, loading, error, sessionExpired, login, logout, retry };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
