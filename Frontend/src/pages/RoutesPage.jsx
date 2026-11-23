import { useState } from "react";
import { useRoutes } from "../hooks/useRoutes";
import DashboardLayout from "../components/DashboardLayout";

function RoutesPage() {
    const [query, setQuery] = useState("");
    const { routes, loading, error, reload } = useRoutes(query);

    return (
        <DashboardLayout
            title="Find Routes"
            subtitle="Search bus routes by number or place."
        >

            <section className="dashboard-section">

                <input
                    className="search-input"
                    type="search"
                    placeholder="Search for a route number, origin or destination"
                    aria-label="Search routes"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />

                {loading && <div className="notice info">Loading routes...</div>}

                {error && (
                    <div className="notice error">
                        {error}{" "}
                        <button type="button" className="page-button ghost" onClick={reload}>
                            Try again
                        </button>
                    </div>
                )}

                {!loading && !error && routes.length === 0 && (
                    <div className="notice info">
                        {query
                            ? "No routes match your search."
                            : "No routes have been added yet."}
                    </div>
                )}

                <div className="route-list">
                    {routes.map((route) => (
                        <article className="route-item" key={route._id}>
                            <div className="route-badge">{route.routeNumber}</div>

                            <div>
                                <h3>{route.origin} → {route.destination}</h3>

                                {route.description && <p>{route.description}</p>}

                                {route.stops.length > 0 && (
                                    <p className="stop-list">
                                        Stops: {route.stops.join(" • ")}
                                    </p>
                                )}
                            </div>
                        </article>
                    ))}
                </div>

            </section>

        </DashboardLayout>
    );
}

export default RoutesPage;
