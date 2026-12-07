import dotenv from "dotenv";
import mongoose from "mongoose";
import app from "./app.js";
import connectDB from "./config/db.js";

// Reads the .env file (used for local development).
// In Docker the variables come from docker-compose instead.
dotenv.config();

const PORT = process.env.PORT || 3001;

const start = async () => {
    // Stop immediately if required settings are missing,
    // instead of failing later in a confusing way.
    if (!process.env.JWT_SECRET) {
        console.error("JWT_SECRET is not set. Add it to your environment.");
        process.exit(1);
    }

    if (!process.env.MONGO_URI) {
        console.error("MONGO_URI is not set. Add it to your environment.");
        process.exit(1);
    }

    if (process.env.JWT_SECRET.length < 16) {
        console.warn("Warning: JWT_SECRET is short. Use a long random value.");
    }

    try {
        await connectDB();
    } catch (error) {
        // Exit so Docker (restart: unless-stopped) can try again
        // once MongoDB is ready.
        console.error("MongoDB connection failed!");
        console.error(error.message);
        process.exit(1);
    }

    const server = app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });

    // "docker stop" sends SIGTERM: close cleanly.
    const shutdown = (signal) => {
        console.log(`${signal} received, shutting down...`);
        server.close(async () => {
            await mongoose.disconnect();
            process.exit(0);
        });
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
};

start();
