import { error } from "node:console";
import { createApp } from "./app";
import { config } from "./config";
import { connectDB } from "./db";

async function startServer() {
    await connectDB();

    const app = createApp();
    app.listen(config.port, () => {
        console.log(`Server listening on http://localhost:${config.port}`);
    });
}

startServer().catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
});