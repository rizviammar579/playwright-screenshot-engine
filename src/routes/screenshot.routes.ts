import { Router } from "express";
import { generateScreenshotsController } from "../controllers/screenshot.controller.js";
import { authenticateApiKey } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/screenshots", authenticateApiKey, generateScreenshotsController);

export default router;
