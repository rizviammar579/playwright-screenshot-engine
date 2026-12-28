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

        const screenshot = await page.screenshot({
            type: "png",
            fullPage: true
        });

        return screenshot;
    } finally {
        await page.close();
    }
};