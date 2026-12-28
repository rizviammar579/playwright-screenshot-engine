import { getBrowser } from "../config/browser.js";

export const captureScreenshot = async (
    html: string
): Promise<Buffer> => {
    const browser = await getBrowser();
    const page = await browser.newPage();

    try {
        await page.setContent(html, {
            waitUntil: "networkidle"
        });

        const screenshot = await page.locator(".screenshot-card").screenshot({
            type: "png"
        });

        return screenshot;
    } finally {
        await page.close();
    }
};