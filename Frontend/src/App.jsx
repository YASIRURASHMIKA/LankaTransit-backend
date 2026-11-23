import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./auth/AuthProvider";
import ProtectedRoute from "./ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import RoutesPage from "./pages/RoutesPage";
import AdminRoutes from "./pages/AdminRoutes";
import NotFound from "./pages/NotFound";

function App() {
    return (
        <BrowserRouter>
            {/* AuthProvider keeps the logged-in user available to every page */}
            <AuthProvider>
                <Routes>

                    {/* Public pages */}
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Pages that need a logged-in user */}
                    <Route
                        path="/dashboard"
                        element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
                    />
                    <Route
                        path="/profile"
                        element={<ProtectedRoute><Profile /></ProtectedRoute>}
                    />
                    <Route
                        path="/routes"
                        element={<ProtectedRoute><RoutesPage /></ProtectedRoute>}
                    />

                    {/* Admin only */}
                    <Route
                        path="/admin/routes"
                        element={
                            <ProtectedRoute roles={["admin"]}>
                                <AdminRoutes />
                            </ProtectedRoute>
                        }
                    />

                    {/* Anything else */}
                    <Route path="*" element={<NotFound />} />

                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
