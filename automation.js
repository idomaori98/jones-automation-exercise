const { chromium } = require("playwright");

async function main() {
    const browser = await chromium.launch({ headless: false, slowMo: 500 });
    const page = await browser.newPage();

    try {
        await page.goto("https://test.netlify.app/");

        await page.getByLabel("Name").fill("Ido Maori");
        await page.getByLabel("Email").fill("idoma@mta.ac.il");
        await page.getByLabel("Phone").fill("0501234567");
        await page.getByLabel("Company").fill("Team 3");
        await page.getByLabel("Website").fill("https://idomaori.com");

        await page.getByLabel("Number of Employees").selectOption("51-500");

        await page.screenshot({ path: "before-submit.png", fullPage: true });

        await page.getByRole("button", { name: "Request a call back" }).click();

        await page.waitForURL(/thank-you/);
        console.log("Reached the thank you page:", page.url());

        await page.screenshot({ path: "thank-you.png", fullPage: true });
    } catch (error) {
        console.error("Automation failed:", error.message);
        await page.screenshot({ path: "failure.png", fullPage: true });
        process.exitCode = 1;
    } finally {
        await browser.close();
    }
}

main();
