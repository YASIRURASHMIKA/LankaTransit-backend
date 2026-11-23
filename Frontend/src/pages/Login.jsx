import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { apiFetch } from "../api";
import { useAuth } from "../auth/useAuth";
import "./Login.css";
import "./Pages.css";

function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, login, sessionExpired } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Already logged in? Go straight to the dashboard.
    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            // auth: false -> a wrong password (401) must not count as an "expired session"
            const data = await apiFetch("/api/auth/login", {
                method: "POST",
                body: { email, password },
                auth: false
            });

            login(data.token, data.user);
            navigate(location.state?.from || "/dashboard", { replace: true });

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">

            <div className="login-card">

                <div className="logo-container">
                    <div className="logo">🚌</div>
                </div>

                <h1 className="login-title">LankaTransit</h1>

                <p className="login-subtitle">
                    Smart public transport, made simple.
                </p>

                <h2 className="login-title">Welcome back</h2>

                <p className="login-subtitle">
                    Sign in to continue to your account
                </p>

                {sessionExpired && !error && (
                    <div className="error-message">
                        Your session has expired. Please sign in again.
                    </div>
                )}

                <form className="login-form" onSubmit={handleLogin}>

                    <div className="input-group">
                        <label htmlFor="login-email">Email address</label>

                        <div className="input-wrapper">
                            <span className="input-icon">✉</span>

                            <input
                                id="login-email"
                                className="login-input"
                                type="email"
                                placeholder="you@example.com"
                                autoComplete="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label htmlFor="login-password">Password</label>

                        <div className="input-wrapper">
                            <span className="input-icon">🔒</span>

                            <input
                                id="login-password"
                                className="login-input"
                                type="password"
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button className="login-button" type="submit" disabled={loading}>
                        {loading ? "Signing in..." : "Sign in"}
                    </button>

                </form>

                {error && <div className="error-message">{error}</div>}

                <p className="auth-switch">
                    New here? <Link to="/register">Create an account</Link>
                </p>

                <div className="login-footer">
                    LankaTransit • Smart transport for Sri Lanka
                </div>

            </div>

        </div>
    );
}

export default Login;
