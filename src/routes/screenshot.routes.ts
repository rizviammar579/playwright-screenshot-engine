import { Router } from "express";
import { generateScreenshotsController } from "../controllers/screenshot.controller.js";

const router = Router();

router.post("/screenshots", generateScreenshotsController);

export default router;
