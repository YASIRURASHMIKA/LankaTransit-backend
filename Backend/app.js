import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./routes/authRoutes.js";
import routeRoutes from "./routes/routeRoutes.js";

const app = express();

app.disable("x-powered-by");

// CORS: by default any origin may call the API (same as before).
// To restrict it, set CORS_ORIGIN to a comma separated list, for example
// CORS_ORIGIN=http://localhost:5173,http://localhost:8081
const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
    : null;

app.use(cors(allowedOrigins ? { origin: allowedOrigins } : undefined));
app.use(express.json({ limit: "10kb" }));

app.get("/", (req, res) => {
    res.send("LankaTransit Backend is running!");
});

// Used by Docker health checks: 200 only when MongoDB is connected.
app.get("/api/health", (req, res) => {
    const connected = mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        status: connected ? "ok" : "unavailable",
        database: connected ? "connected" : "disconnected"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/routes", routeRoutes);

// Unknown URL
app.use((req, res) => {
    res.status(404).json({ message: "Not found" });
});

// Any error that was not handled earlier (for example, broken JSON in a request)
app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Invalid JSON in request body" });
    }

    if (err.type === "entity.too.large") {
        return res.status(413).json({ message: "Request body too large" });
    }

    console.error(err);
    res.status(500).json({ message: "Server error" });
});

export default app;
