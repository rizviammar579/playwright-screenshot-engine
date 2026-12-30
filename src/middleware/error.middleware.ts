import type { Request, Response, NextFunction } from "express";

export const errorMiddleware = (
    err: Error & { type?: string },
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    if (err instanceof SyntaxError && "body" in err) {
        res.status(400).json({
            success: false,
            message: "Invalid JSON request body"
        });
        return;
    }

    if (err.type === "entity.too.large") {
        res.status(413).json({
            success: false,
            message: "Request payload too large"
        });
        return;
    }

    console.error("Unexpected server error:", err);

    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
}