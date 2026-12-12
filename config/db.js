
import mongoose from "mongoose";

const connectDB = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing in .env file");
        }

        const connection = await mongoose.connect(
            process.env.MONGODB_URI
        );

        console.log("--------------------------------");
        console.log("ROYAL HOTEL DATABASE CONNECTED");
        console.log("MongoDB Host:", connection.connection.host);
        console.log("Database:", connection.connection.name);
        console.log("--------------------------------");

    } catch (error) {
        console.error("MongoDB Connection Failed:", error.message);
        throw error;
    }
};

export default connectDB;
