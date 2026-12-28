import app from "./app.js";
import { closeBrowser } from "./config/browser.js";

const PORT = process.env.PORT || 4000;

const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

let isShuttingDown = false;

const shutdown = async () => {
    if (isShuttingDown) return;

    isShuttingDown = true;
    console.log("Shutting down server...");

    server.close(async () => {

        await closeBrowser();
        process.exit(0);
        
    });

   server.closeAllConnections();
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);