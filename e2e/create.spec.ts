import { expect, test } from "@playwright/test";
import { admission, roomError } from "./admission.ts";

const CREATE_URL = "**/rooms/create";

test.beforeEach(async ({ page }) => {
    await page.goto("/create");
});

test("the submit button stays disabled until the nickname is filled", async ({ page }) => {
    const submit = page.getByRole("button", { name: "Créer la salle" });
    await expect(submit).toBeDisabled();

    await page.getByLabel("Ton pseudo").fill("   ");
    await expect(submit).toBeDisabled();

    await page.getByLabel("Ton pseudo").fill("Alice");
    await expect(submit).toBeEnabled();
});

test("the nickname is limited to 16 characters", async ({ page }) => {
    await page.getByLabel("Ton pseudo").fill("a".repeat(30));

    await expect(page.getByLabel("Ton pseudo")).toHaveValue("a".repeat(16));
});

test("creating a room sends the nickname and opens the lobby", async ({ page }) => {
    let body: unknown;
    await page.route(CREATE_URL, (route) => {
        body = route.request().postDataJSON();
        return route.fulfill({ status: 201, json: admission() });
    });

    await page.getByLabel("Ton pseudo").fill("  Alice  ");
    await page.getByRole("button", { name: "Créer la salle" }).click();

    await expect(page).toHaveURL(/\/lobby\/12345$/);
    expect(body).toEqual({ nickname: "Alice" });
});

test("an unreachable server shows a connection error", async ({ page }) => {
    await page.route(CREATE_URL, (route) => route.abort());

    await page.getByLabel("Ton pseudo").fill("Alice");
    await page.getByRole("button", { name: "Créer la salle" }).click();

    await expect(page.getByText("Connexion impossible")).toBeVisible();
    await expect(page).toHaveURL(/\/create$/);
});

test("a server error shows its message", async ({ page }) => {
    await page.route(CREATE_URL, (route) =>
        route.fulfill({
            status: 400,
            json: roomError("INVALID_REQUEST", "Nickname is invalid"),
        }),
    );

    await page.getByLabel("Ton pseudo").fill("Alice");
    await page.getByRole("button", { name: "Créer la salle" }).click();

    await expect(page.getByText("Nickname is invalid")).toBeVisible();
    await expect(page).toHaveURL(/\/create$/);
});

test("the back link returns to the home page", async ({ page }) => {
    await page.getByRole("link", { name: "← Retour" }).click();

    await expect(page).toHaveURL(/\/$/);
});
