import app from "./app.js";
import { closeBrowser } from "./config/browser.js";
import "dotenv/config";

if (!process.env.API_KEY?.trim()) {
    console.error("API_KEY is not configured. Server cannot start.");
    process.exit(1);
}

const PORT = process.env.PORT || 4000;

const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

let isShuttingDown = false;

const shutdown = async () => {
    if (isShuttingDown) return;

    isShuttingDown = true;
    console.log("Shutting down server...");

    server.close(async (err) => {
    if (err) {
        console.error("Error closing HTTP server:", err);
    }

    try {
        await closeBrowser();
    } catch (error) {
        console.error("Error closing browser:", error);
    } finally {
        process.exit(err ? 1 : 0);
    }
});

   server.closeAllConnections();
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);