import { expect, test } from "@playwright/test";

test.use({
    permissions: ["microphone"],
    launchOptions: {
        args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
    },
});

test("grants the microphone on click and releases it on stop", async ({ page }) => {
    await page.goto("/join");

    await page.getByRole("button", { name: "Tester" }).click();
    await expect(page.getByText("Micro autorisé")).toBeVisible();

    await page.getByRole("button", { name: "Couper" }).click();
    await expect(page.getByText("Tester le micro")).toBeVisible();
});
