import mongoose from "mongoose";
import User from "../../models/User.js";
import Route from "../../models/Route.js";

// Tests use their OWN settings. They never read your real .env file,
// so they can never touch your real MongoDB database.
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-only-secret-not-used-anywhere-else";

const TEST_URI =
    process.env.MONGO_URI_TEST || "mongodb://127.0.0.1:27017/lankatransit_test";

// Safety check: refuse to continue unless the database name ends with "_test".
const assertTestDatabase = () => {
    const name = mongoose.connection.name;

    if (!name || !name.endsWith("_test")) {
        throw new Error(
            `Refusing to run tests on database "${name}". ` +
            `The test database name must end with "_test".`
        );
    }
};

export const connectTestDb = async () => {
    await mongoose.connect(TEST_URI, { serverSelectionTimeoutMS: 5000 });

    try {
        assertTestDatabase();
    } catch (error) {
        await mongoose.disconnect();
        throw error;
    }

    // Make sure the unique indexes exist before the tests start.
    await User.init();
    await Route.init();
};

// Deletes all documents, but only after confirming this is the test database.
export const clearTestDb = async () => {
    assertTestDatabase();

    const collections = Object.values(mongoose.connection.collections);
    await Promise.all(collections.map((collection) => collection.deleteMany({})));
};

export const closeTestDb = async () => {
    await mongoose.disconnect();
};
