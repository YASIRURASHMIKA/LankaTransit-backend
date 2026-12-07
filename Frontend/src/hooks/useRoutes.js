import { useEffect, useState } from "react";
import { apiFetch } from "../api";

// Loads bus routes from the backend (GET /api/routes).
// Pass a search text to filter. Typing is "debounced": we wait 300 ms after the
// last key press so we do not send a request for every single letter.
export function useRoutes(query = "") {
    const [state, setState] = useState({ routes: [], loading: true, error: "" });
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let cancelled = false;

        const timer = setTimeout(() => {
            const search = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : "";

            apiFetch(`/api/routes${search}`, { auth: false })
                .then((data) => {
                    if (!cancelled) setState({ routes: data.routes, loading: false, error: "" });
                })
                .catch((err) => {
                    if (!cancelled) setState({ routes: [], loading: false, error: err.message });
                });
        }, query ? 300 : 0);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [query, attempt]);

    return { ...state, reload: () => setAttempt((n) => n + 1) };
}
