import { useState } from "react";
import { apiFetch } from "../api";
import { useRoutes } from "../hooks/useRoutes";
import DashboardLayout from "../components/DashboardLayout";

const emptyForm = {
    routeNumber: "",
    origin: "",
    destination: "",
    stops: "",
    description: ""
};

function AdminRoutes() {
    const { routes, loading, error: loadError, reload } = useRoutes();

    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const updateField = (field) => (e) =>
        setForm((current) => ({ ...current, [field]: e.target.value }));

    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
    };

    const startEdit = (route) => {
        setEditingId(route._id);
        setForm({
            routeNumber: route.routeNumber,
            origin: route.origin,
            destination: route.destination,
            stops: route.stops.join(", "),
            description: route.description || ""
        });
        setMessage("");
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");
        setSaving(true);

        // The stops box holds "Fort, Pettah, Borella" -> ["Fort", "Pettah", "Borella"]
        const body = {
            ...form,
            stops: form.stops.split(",").map((s) => s.trim()).filter(Boolean)
        };

        try {
            if (editingId) {
                await apiFetch(`/api/routes/${editingId}`, { method: "PUT", body });
                setMessage("Route updated.");
            } else {
                await apiFetch("/api/routes", { method: "POST", body });
                setMessage("Route created.");
            }

            resetForm();
            reload();

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (route) => {
        if (!window.confirm(`Delete route ${route.routeNumber}?`)) return;

        setMessage("");
        setError("");

        try {
            await apiFetch(`/api/routes/${route._id}`, { method: "DELETE" });
            setMessage("Route deleted.");
            if (editingId === route._id) resetForm();
            reload();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <DashboardLayout
            title="Manage Routes"
            subtitle="Add, edit or delete bus routes (admins only)."
        >

            <section className="dashboard-section">
                <div className="panel">

                    <h2>{editingId ? "Edit route" : "Add a route"}</h2>

                    <form className="form-grid" onSubmit={handleSubmit}>

                        <div>
                            <label htmlFor="route-number">Route number</label>
                            <input id="route-number" value={form.routeNumber}
                                onChange={updateField("routeNumber")} maxLength={10} required />
                        </div>

                        <div>
                            <label htmlFor="route-origin">Origin</label>
                            <input id="route-origin" value={form.origin}
                                onChange={updateField("origin")} maxLength={80} required />
                        </div>

                        <div>
                            <label htmlFor="route-destination">Destination</label>
                            <input id="route-destination" value={form.destination}
                                onChange={updateField("destination")} maxLength={80} required />
                        </div>

                        <div>
                            <label htmlFor="route-stops">Stops (separate with commas, in order)</label>
                            <input id="route-stops" value={form.stops}
                                onChange={updateField("stops")} />
                        </div>

                        <div>
                            <label htmlFor="route-description">Description (optional)</label>
                            <textarea id="route-description" rows={2} value={form.description}
                                onChange={updateField("description")} maxLength={300} />
                        </div>

                        <div className="route-actions" style={{ marginLeft: 0 }}>
                            <button type="submit" className="page-button" disabled={saving}>
                                {saving ? "Saving..." : editingId ? "Save changes" : "Add route"}
                            </button>

                            {editingId && (
                                <button type="button" className="page-button ghost" onClick={resetForm}>
                                    Cancel
                                </button>
                            )}
                        </div>

                    </form>

                    {message && <div className="notice success">{message}</div>}
                    {error && <div className="notice error">{error}</div>}

                </div>
            </section>

            <section className="dashboard-section">
                <h2>Existing routes</h2>

                {loading && <div className="notice info">Loading routes...</div>}
                {loadError && <div className="notice error">{loadError}</div>}

                {!loading && !loadError && routes.length === 0 && (
                    <div className="notice info">No routes yet. Add the first one above.</div>
                )}

                <div className="route-list">
                    {routes.map((route) => (
                        <article className="route-item" key={route._id}>
                            <div className="route-badge">{route.routeNumber}</div>

                            <div>
                                <h3>{route.origin} → {route.destination}</h3>
                                {route.stops.length > 0 && (
                                    <p className="stop-list">Stops: {route.stops.join(" • ")}</p>
                                )}
                            </div>

                            <div className="route-actions">
                                <button type="button" className="page-button ghost"
                                    onClick={() => startEdit(route)}>Edit</button>
                                <button type="button" className="page-button danger"
                                    onClick={() => handleDelete(route)}>Delete</button>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

        </DashboardLayout>
    );
}

export default AdminRoutes;
