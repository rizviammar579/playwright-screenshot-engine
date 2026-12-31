import { Router } from "express";
import { generateScreenshotsController } from "../controllers/screenshot.controller.js";
import { authenticateRequest } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/screenshots", authenticateRequest, generateScreenshotsController);

export default router;
