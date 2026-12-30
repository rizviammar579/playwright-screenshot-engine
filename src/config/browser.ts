import type { Browser } from "playwright";
import { chromium } from "playwright";

let browser: Browser | null = null;

export const getBrowser = async (): Promise<Browser> => {
    if (!browser || !browser.isConnected()) {
        browser = await chromium.launch({
            headless: true
        });
    }

    return browser;
};

export const closeBrowser = async (): Promise<void> => {
    if (browser) {
        try {
            await browser.close();
        } finally {
            browser = null;
        }
    }
};