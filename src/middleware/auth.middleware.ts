import type { Request, Response, NextFunction } from "express";
import { timingSafeEqual } from "node:crypto";

export const authenticateRequest = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const expectedApiKey = process.env.API_KEY;
    const providedApiKey = req.headers["x-api-key"];

    if (!expectedApiKey || !providedApiKey || typeof providedApiKey !== "string") {
        res.status(401).json({
            success: false,
            message: "Unauthorized"
        });
        return;
    }

    const expectedBuffer = Buffer.from(expectedApiKey);
    const providedBuffer = Buffer.from(providedApiKey);

    if (
        expectedBuffer.length !== providedBuffer.length ||
        !timingSafeEqual(expectedBuffer, providedBuffer)
    ) {
        res.status(401).json({
            success: false,
            message: "Unauthorized"
        });
        return;
    }

    next();
};
