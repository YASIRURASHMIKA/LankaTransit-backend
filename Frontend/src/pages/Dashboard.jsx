import { Link } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { useRoutes } from "../hooks/useRoutes";
import DashboardLayout from "../components/DashboardLayout";

function Dashboard() {
    const { user } = useAuth();
    const { routes, loading, error } = useRoutes();

    return (
        <DashboardLayout
            title="Passenger Dashboard"
            subtitle="Manage your travel with LankaTransit."
        >

            <section className="welcome-section">
                <div>
                    <h1>Welcome, {user.name}! 👋</h1>
                    <p>Plan your journeys and explore public transport across Sri Lanka.</p>
                </div>
            </section>

            <section className="dashboard-section">
                <h2>Quick Actions</h2>

                <div className="action-grid">

                    <Link to="/routes" className="action-card">
                        <span>🗺️</span>
                        <h3>Find Routes</h3>
                        <p>Search available bus routes and stops.</p>
                    </Link>

                    <Link to="/profile" className="action-card">
                        <span>👤</span>
                        <h3>My Profile</h3>
                        <p>View or update your account details.</p>
                    </Link>

                    {user.role === "admin" && (
                        <Link to="/admin/routes" className="action-card">
                            <span>🛠️</span>
                            <h3>Manage Routes</h3>
                            <p>Add, edit or delete bus routes.</p>
                        </Link>
                    )}

                </div>
            </section>

            <section className="dashboard-section">
                <h2>Route information</h2>

                <div className="journey-placeholder">
                    <span>🚌</span>

                    {loading ? (
                        <h3>Loading routes...</h3>
                    ) : error ? (
                        <h3>{error}</h3>
                    ) : routes.length === 0 ? (
                        <>
                            <h3>No routes added yet</h3>
                            <p>
                                {user.role === "admin"
                                    ? "Use Manage Routes to add the first route."
                                    : "An administrator has not added any routes yet."}
                            </p>
                        </>
                    ) : (
                        <>
                            <h3>{routes.length} route{routes.length === 1 ? "" : "s"} available</h3>
                            <p>
                                Latest: {routes[0].routeNumber} ({routes[0].origin} → {routes[0].destination})
                            </p>
                        </>
                    )}
                </div>
            </section>

            <section className="dashboard-section">
                <h2>My Account</h2>

                <div className="account-card">
                    <div className="account-icon">👤</div>

                    <div>
                        <h3>{user.name}</h3>
                        <p>{user.email} • {user.role}</p>
                    </div>
                </div>
            </section>

        </DashboardLayout>
    );
}

export default Dashboard;
