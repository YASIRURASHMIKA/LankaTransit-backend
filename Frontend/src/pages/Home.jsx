import { Link } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { useRoutes } from "../hooks/useRoutes";
import "./Home.css";

function Home() {
    const { user } = useAuth();
    const { routes, loading, error } = useRoutes();

    // Only the first few routes are shown on the home page.
    // Everything here comes from the backend database. Nothing is made up.
    const shownRoutes = routes.slice(0, 5);
    const firstRoute = routes[0];

    const features = [
        {
            icon: "📍",
            title: "Routes & Stops",
            description:
                "Find available routes and important bus stops easily."
        },
        {
            icon: "🚌",
            title: "Bus Tracking (planned)",
            description:
                "Live bus locations need a GPS data source and are not part of this version."
        },
        {
            icon: "⏱️",
            title: "Estimated Arrival (planned)",
            description:
                "Arrival times will be added together with live tracking."
        },
        {
            icon: "🔔",
            title: "Service Alerts (planned)",
            description:
                "Delay and service notices are planned for a later version."
        }
    ];

    return (
        <div className="home-page">

            {/* Navbar */}
            <nav className="navbar">
                <div className="navbar-logo">
                    🚌 <span>LankaTransit</span>
                </div>

                <div className="navbar-links">
                    <a href="#home">Home</a>
                    <a href="#features">Features</a>
                    <a href="#routes">Routes</a>
                    {user ? (
                        <Link to="/dashboard">Dashboard</Link>
                    ) : (
                        <Link to="/login">Login</Link>
                    )}
                </div>
            </nav>

            {/* Hero Section */}
            <section className="hero-section" id="home">
                <div className="hero-content">

                    <div className="hero-badge">
                        🇱🇰 Smart Public Transport
                    </div>

                    <h1>
                        Travel smarter with{" "}
                        <span>LankaTransit</span>
                    </h1>

                    <p>
                        A smarter way to find bus routes and plan
                        your journey across Sri Lanka.
                    </p>

                    <div className="hero-buttons">
                        <button
                            className="primary-button"
                            onClick={() =>
                                document
                                    .getElementById("routes")
                                    ?.scrollIntoView({ behavior: "smooth" })
                            }
                        >
                            View Routes
                        </button>

                        <button
                            className="secondary-button"
                            onClick={() =>
                                document
                                    .getElementById("features")
                                    ?.scrollIntoView({ behavior: "smooth" })
                            }
                        >
                            Explore Features
                        </button>
                    </div>

                </div>

                <div className="hero-visual">
                    <div className="bus-card">
                        <div className="bus-icon">🚌</div>

                        <div>
                            <strong>
                                {firstRoute ? `Route ${firstRoute.routeNumber}` : "Bus routes"}
                            </strong>
                            <p>
                                {firstRoute
                                    ? `${firstRoute.origin} → ${firstRoute.destination}`
                                    : "Route information for Sri Lanka"}
                            </p>
                        </div>
                    </div>

                    <div className="route-line">
                        <div className="route-point"></div>
                        <div className="route-track"></div>
                        <div className="route-point"></div>
                    </div>

                    <div className="route-labels">
                        <span>{firstRoute ? firstRoute.origin : "Start"}</span>
                        <span>{firstRoute ? firstRoute.destination : "Destination"}</span>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="features-section" id="features">

                <div className="section-heading">
                    <span>FEATURES</span>
                    <h2>Everything you need for a better journey</h2>
                    <p>
                        LankaTransit brings essential public transport
                        information together in one place.
                    </p>
                </div>

                <div className="features-grid">
                    {features.map((feature) => (
                        <div className="feature-card" key={feature.title}>
                            <div className="feature-icon">{feature.icon}</div>
                            <h3>{feature.title}</h3>
                            <p>{feature.description}</p>
                        </div>
                    ))}
                </div>

            </section>

            {/* Routes from the backend */}
            <section className="buses-section" id="routes">

                <div className="section-heading">
                    <span>ROUTES</span>
                    <h2>Bus routes</h2>
                    <p>Route information stored in the LankaTransit database.</p>
                </div>

                <div className="bus-list">

                    {loading && <p>Loading routes...</p>}

                    {error && <p>{error}</p>}

                    {!loading && !error && shownRoutes.length === 0 && (
                        <p>No routes have been added yet.</p>
                    )}

                    {shownRoutes.map((route) => (
                        <div className="bus-status-card" key={route._id}>
                            <div className="bus-number">{route.routeNumber}</div>

                            <div className="bus-details">
                                <h3>{route.origin} → {route.destination}</h3>
                                {route.description && (
                                    <span className="status">{route.description}</span>
                                )}
                            </div>

                            <div className="bus-eta">
                                <small>STOPS</small>
                                <strong>{route.stops.length}</strong>
                            </div>
                        </div>
                    ))}

                </div>

            </section>

            {/* How It Works */}
            <section className="how-section">

                <div className="section-heading">
                    <span>HOW IT WORKS</span>
                    <h2>Plan your journey in three steps</h2>
                </div>

                <div className="steps">

                    <div className="step">
                        <div>1</div>
                        <h3>Create an account</h3>
                        <p>Register for free and sign in.</p>
                    </div>

                    <div className="step">
                        <div>2</div>
                        <h3>Find your route</h3>
                        <p>Search for the route number, origin or destination.</p>
                    </div>

                    <div className="step">
                        <div>3</div>
                        <h3>Start your journey</h3>
                        <p>Use the stop information to plan your trip.</p>
                    </div>

                </div>

            </section>

            {/* Footer */}
            <footer className="footer">
                <div>
                    <strong>🚌 LankaTransit</strong>
                    <p>Smart public transport for Sri Lanka.</p>
                </div>

                <div className="footer-right">
                    <p>DevOps Project • 2026</p>
                </div>
            </footer>

        </div>
    );
}

export default Home;
