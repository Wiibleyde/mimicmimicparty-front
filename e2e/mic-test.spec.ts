import { expect, test } from "@playwright/test";

const PAGES = ["/join", "/create"];

for (const path of PAGES) {
    test.describe(`mic test on ${path}`, () => {
        test("does not ask for the microphone on load", async ({ page }) => {
            await page.addInitScript(() => {
                (window as unknown as { micRequests: number }).micRequests = 0;
                navigator.mediaDevices.getUserMedia = () => {
                    (window as unknown as { micRequests: number }).micRequests += 1;
                    return Promise.reject(new DOMException("denied", "NotAllowedError"));
                };
            });
            await page.goto(path);

            await expect(page.getByText("Tester le micro")).toBeVisible();
            expect(
                await page.evaluate(
                    () => (window as unknown as { micRequests: number }).micRequests,
                ),
            ).toBe(0);
        });

        test("shows a denied state and lets the player retry", async ({ page }) => {
            await page.addInitScript(() => {
                navigator.mediaDevices.getUserMedia = () =>
                    Promise.reject(new DOMException("denied", "NotAllowedError"));
            });
            await page.goto(path);

            await page.getByRole("button", { name: "Tester" }).click();

            await expect(page.getByText("Micro refusé", { exact: true })).toBeVisible();
            await expect(page.getByRole("button", { name: "Réessayer" })).toBeVisible();
        });

        test("shows an unavailable state when no microphone is found", async ({ page }) => {
            await page.addInitScript(() => {
                navigator.mediaDevices.getUserMedia = () =>
                    Promise.reject(new DOMException("none", "NotFoundError"));
            });
            await page.goto(path);

            await page.getByRole("button", { name: "Tester" }).click();

            await expect(page.getByText("Micro indisponible", { exact: true })).toBeVisible();
            await expect(page.getByText("Aucun micro détecté")).toBeVisible();
        });
    });
}
