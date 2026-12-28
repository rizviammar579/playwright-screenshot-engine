import express from "express";
import screenshotRoutes from "./routes/screenshot.routes.js";

const app = express();

app.use(express.json({
    limit: "250kb"
}));

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Playwright Screenshot Engine is running"
    });
});

app.use("/api", screenshotRoutes);

export default app;
