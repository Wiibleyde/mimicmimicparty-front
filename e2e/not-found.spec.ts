import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
    await page.goto("/cette-page-nexiste-pas");
});

test("an unknown url shows the not found page", async ({ page }) => {
    await expect(
        page.getByRole("heading", { name: "Cette page s'est fait saboter." }),
    ).toBeVisible();
});

test("the not found page leads back to the home page", async ({ page }) => {
    await page.getByRole("button", { name: "Retour à l'accueil" }).click();

    await expect(page).toHaveURL(/\/$/);
});

test("the not found page leads to the join page", async ({ page }) => {
    await page.getByRole("button", { name: "Rejoindre avec un code" }).click();

    await expect(page).toHaveURL(/\/join$/);
});
