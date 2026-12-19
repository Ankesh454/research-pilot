import mongoose from "mongoose";

import { env } from "./env.js";

export const connectDB = async () => {

    const connection = await mongoose.connect(
        env.MONGODB_URI,
        {
            dbName: env.DB_NAME,
            maxPoolSize: 10,
            minPoolSize: 0,
            serverSelectionTimeoutMS: 10000
        }
    );

    console.log(
        `MongoDB connected: ${connection.connection.name}`
    );

    return connection;
};


export const disconnectDB = async () => {

    await mongoose.disconnect();

    console.log("MongoDB disconnected");

};
