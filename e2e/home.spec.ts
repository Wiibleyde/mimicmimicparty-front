import { expect, test } from "@playwright/test";

test("the home page leads to the join page", async ({ page }) => {
    await page.goto("/");

    await expect(
        page.getByRole("heading", { name: "Tu entends un son. Tu as une seule prise." }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Rejoindre avec un code" }).click();

    await expect(page).toHaveURL(/\/join$/);
    await expect(page.getByRole("heading", { name: "Rejoindre une salle" })).toBeVisible();
});

test("the home page leads to the create page", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Créer une salle" }).click();

    await expect(page).toHaveURL(/\/create$/);
});
