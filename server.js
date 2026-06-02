import app from "./src/app.js";
import http from "http";
import { connectDB } from "./src/config/database.js";
import { env } from "./src/config/env.js";

const startServer = async () => {
    try {
        await connectDB();

        const server = http.createServer(app);

        server.listen(env.PORT, () => {
            console.log(`✓ Server is running on http://localhost:${env.PORT}`);
        });
    } catch (error) {
        console.error("✗ Failed to start server:", error.message);
        process.exit(1);
    }
};

startServer();