// One-time migration: the User model now stores emails in lowercase.
// Users who registered earlier with capital letters (for example "Sam@Mail.com")
// would not be able to log in, so this script converts their emails to lowercase.
// It does NOT touch passwords, names or roles. It skips (and reports) conflicts.
//
// Usage (local):   npm run migrate-emails
// Usage (Docker):  docker compose exec backend node scripts/migrateEmails.js
import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.js";

dotenv.config();

try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });

    // Use the raw collection so we see the stored values exactly as they are.
    const users = await User.collection.find({}, { projection: { email: 1 } }).toArray();

    let changed = 0;
    let skipped = 0;

    for (const user of users) {
        const lower = String(user.email).trim().toLowerCase();

        if (lower === user.email) continue;

        const clash = await User.collection.findOne({ email: lower, _id: { $ne: user._id } });

        if (clash) {
            console.warn(`SKIPPED ${user.email}: ${lower} already exists as another account`);
            skipped++;
            continue;
        }

        await User.collection.updateOne({ _id: user._id }, { $set: { email: lower } });
        console.log(`Updated ${user.email} -> ${lower}`);
        changed++;
    }

    console.log(`Done. Updated: ${changed}, skipped: ${skipped}, total users: ${users.length}`);
} catch (error) {
    console.error("Failed:", error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
