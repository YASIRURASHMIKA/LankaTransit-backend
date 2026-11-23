import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./auth/useAuth";
import "./pages/Pages.css";

// Wraps a page that needs a logged-in user.
// Optional: roles={["admin"]} also restricts the page to certain roles.
// (This only hides the page. The backend still enforces the real rule.)
function ProtectedRoute({ children, roles }) {
    const { user, loading, error, retry } = useAuth();
    const location = useLocation();

    if (loading) {
        return <div className="page-status">Loading...</div>;
    }

    if (!user && error) {
        return (
            <div className="page-status">
                <p>{error}</p>
                <button type="button" className="page-button" onClick={retry}>
                    Try again
                </button>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    if (roles && !roles.includes(user.role)) {
        return (
            <div className="page-status">
                <h2>Access denied</h2>
                <p>You do not have permission to view this page.</p>
            </div>
        );
    }

    return children;
}

export default ProtectedRoute;
