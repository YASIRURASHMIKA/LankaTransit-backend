import { useState } from "react";
import { apiFetch } from "../api";
import { useAuth } from "../auth/useAuth";
import DashboardLayout from "../components/DashboardLayout";

function Profile() {
    const { user, setUser } = useAuth();

    const [name, setName] = useState(user.name);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSave = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");
        setSaving(true);

        try {
            const data = await apiFetch("/api/auth/profile", {
                method: "PUT",
                body: { name }
            });

            setUser(data.user);
            setMessage("Profile updated.");

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <DashboardLayout title="My Profile" subtitle="Your account details.">

            <section className="dashboard-section">
                <div className="panel">

                    <form className="form-grid" onSubmit={handleSave}>

                        <div>
                            <label htmlFor="profile-name">Name</label>
                            <input
                                id="profile-name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="profile-email">Email (cannot be changed)</label>
                            <input id="profile-email" type="email" value={user.email} disabled />
                        </div>

                        <div>
                            <label htmlFor="profile-role">Role</label>
                            <input id="profile-role" type="text" value={user.role} disabled />
                        </div>

                        <div>
                            <button type="submit" className="page-button" disabled={saving}>
                                {saving ? "Saving..." : "Save changes"}
                            </button>
                        </div>

                    </form>

                    {message && <div className="notice success">{message}</div>}
                    {error && <div className="notice error">{error}</div>}

                </div>
            </section>

        </DashboardLayout>
    );
}

export default Profile;
