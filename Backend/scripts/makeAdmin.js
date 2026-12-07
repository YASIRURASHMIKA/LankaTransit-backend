// Gives an existing user the "admin" role.
// Usage (local):   npm run make-admin -- you@example.com
// Usage (Docker):  docker compose exec backend node scripts/makeAdmin.js you@example.com
import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.js";

dotenv.config();

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
    console.error("Usage: node scripts/makeAdmin.js <email>");
    process.exit(1);
}

try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });

    const user = await User.findOneAndUpdate(
        { email },
        { role: "admin" },
        { new: true }
    );

    if (!user) {
        console.error(`No user found with email ${email}. Register first.`);
        process.exitCode = 1;
    } else {
        console.log(`${user.email} is now an admin.`);
    }
} catch (error) {
    console.error("Failed:", error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
