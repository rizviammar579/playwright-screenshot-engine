import { Router } from "express";
import { generateScreenshotsController } from "../controllers/screenshot.controller.js";
import { authenticateRequest } from "../middleware/auth.middleware.js";
import { rateLimiter } from "../middleware/rate-limiter.middleware.js";

const router = Router();

router.post("/screenshots", authenticateRequest, rateLimiter, generateScreenshotsController);

export default router;
