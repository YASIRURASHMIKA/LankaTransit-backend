import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import "../pages/Dashboard.css";
import "../pages/Pages.css";

// The sidebar + top bar shared by all logged-in pages.
function DashboardLayout({ title, subtitle, children }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const linkClass = ({ isActive }) => (isActive ? "active" : undefined);

    return (
        <div className="dashboard-page">

            <aside className="dashboard-sidebar">
                <div className="dashboard-logo">🚌 LankaTransit</div>

                <nav className="sidebar-nav">
                    <NavLink to="/dashboard" className={linkClass}>🏠 Dashboard</NavLink>
                    <NavLink to="/routes" className={linkClass}>🗺️ Find Routes</NavLink>
                    <NavLink to="/profile" className={linkClass}>👤 My Profile</NavLink>
                    {user?.role === "admin" && (
                        <NavLink to="/admin/routes" className={linkClass}>
                            🛠️ Manage Routes
                        </NavLink>
                    )}
                </nav>

                <button type="button" className="sidebar-logout" onClick={handleLogout}>
                    ↩ Logout
                </button>
            </aside>

            <main className="dashboard-main">
                <header className="dashboard-header">
                    <div>
                        <h2>{title}</h2>
                        {subtitle && <p>{subtitle}</p>}
                    </div>
                    <div className="passenger-avatar">👤</div>
                </header>

                {children}

                <footer className="dashboard-footer">
                    LankaTransit © 2026 | Smart Public Transport
                </footer>
            </main>

        </div>
    );
}

export default DashboardLayout;
