import mongoose from "mongoose";
import { config } from "./config";

export async function connectDB(uri:string = config.mongodUri) {
    await mongoose.connect(uri);
    console.log("Connected to MongoDB");
}

export async function disconnectDB() {
    await mongoose.disconnect();
    console.log("Disconnected form MongoDB");
}