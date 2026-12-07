import mongoose from "mongoose";

// Connects to MongoDB. If the connection fails this function throws an error,
// and server.js decides what to do (it stops the app so Docker can restart it).
const connectDB = async () => {
    console.log("Connecting to MongoDB...");

    const connection = await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 10000
    });

    console.log("MongoDB connected successfully");
    console.log(`MongoDB host: ${connection.connection.host}`);
};

export default connectDB;
