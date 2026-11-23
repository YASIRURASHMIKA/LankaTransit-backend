import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { apiFetch } from "../api";
import { useAuth } from "../auth/useAuth";
import "./Login.css";
import "./Pages.css";

function Register() {
    const navigate = useNavigate();
    const { user, login } = useAuth();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");

        // Checked in the browser first for a quick answer.
        // The backend repeats these checks, because the browser can be bypassed.
        if (password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }

        if (password !== confirm) {
            setError("The two passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            await apiFetch("/api/auth/register", {
                method: "POST",
                body: { name, email, password },
                auth: false
            });

            // Log the new user in straight away
            const data = await apiFetch("/api/auth/login", {
                method: "POST",
                body: { email, password },
                auth: false
            });

            login(data.token, data.user);
            navigate("/dashboard", { replace: true });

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

                <h1 className="login-title">Create your account</h1>

                <p className="login-subtitle">Join LankaTransit as a passenger</p>

                <form className="login-form" onSubmit={handleRegister}>

                    <div className="input-group">
                        <label htmlFor="reg-name">Full name</label>
                        <div className="input-wrapper">
                            <span className="input-icon">👤</span>
                            <input
                                id="reg-name"
                                className="login-input"
                                type="text"
                                placeholder="Your name"
                                autoComplete="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label htmlFor="reg-email">Email address</label>
                        <div className="input-wrapper">
                            <span className="input-icon">✉</span>
                            <input
                                id="reg-email"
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
                        <label htmlFor="reg-password">Password</label>
                        <div className="input-wrapper">
                            <span className="input-icon">🔒</span>
                            <input
                                id="reg-password"
                                className="login-input"
                                type="password"
                                placeholder="At least 8 characters"
                                autoComplete="new-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label htmlFor="reg-confirm">Confirm password</label>
                        <div className="input-wrapper">
                            <span className="input-icon">🔒</span>
                            <input
                                id="reg-confirm"
                                className="login-input"
                                type="password"
                                placeholder="Repeat the password"
                                autoComplete="new-password"
                                value={confirm}
                                onChange={(e) => setConfirm(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button className="login-button" type="submit" disabled={loading}>
                        {loading ? "Creating account..." : "Create account"}
                    </button>

                </form>

                {error && <div className="error-message">{error}</div>}

                <p className="auth-switch">
                    Already registered? <Link to="/login">Sign in</Link>
                </p>

            </div>

        </div>
    );
}

export default Register;
