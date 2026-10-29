import { expect, test } from "@playwright/test";
import { admission, ROOM_CODE } from "./admission.ts";

test("the lobby shows the room code", async ({ page }) => {
    await page.goto(`/lobby/${ROOM_CODE}`);

    await expect(page.getByText(ROOM_CODE, { exact: true })).toBeVisible();
    await expect(page.getByText("Bienvenue")).toHaveCount(0);
});

test("the lobby greets the player who created the room", async ({ page }) => {
    await page.route("**/rooms/create", (route) =>
        route.fulfill({ status: 201, json: admission() }),
    );
    await page.goto("/create");

    await page.getByLabel("Ton pseudo").fill("Alice");
    await page.getByRole("button", { name: "Créer la salle" }).click();

    await expect(page.getByText(/Bienvenue Alice/)).toBeVisible();
});

test("the lobby greets the player who joined the room", async ({ page }) => {
    await page.route(`**/rooms/${ROOM_CODE}/join`, (route) =>
        route.fulfill({ status: 201, json: admission({ playerId: "p2" }) }),
    );
    await page.goto("/join");

    await page.getByRole("textbox", { name: "Code de la salle" }).fill(ROOM_CODE);
    await page.getByLabel("Ton pseudo").fill("Bob");
    await page.getByRole("button", { name: "Rejoindre" }).click();

    await expect(page.getByText(/Bienvenue Bob/)).toBeVisible();
});

test("the lobby does not leak the session of another room", async ({ page }) => {
    await page.route("**/rooms/create", (route) =>
        route.fulfill({ status: 201, json: admission() }),
    );
    await page.goto("/create");
    await page.getByLabel("Ton pseudo").fill("Alice");
    await page.getByRole("button", { name: "Créer la salle" }).click();
    await expect(page).toHaveURL(/\/lobby\/12345$/);

    await page.goto("/lobby/99999");

    await expect(page.getByText("Bienvenue")).toHaveCount(0);
});

test("the copy button copies the room code", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto(`/lobby/${ROOM_CODE}`);

    await page.getByRole("button", { name: "Copier le code" }).click();

    await expect(page.getByRole("button", { name: "Copié !" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(ROOM_CODE);
});

test("the back link leads to the join page", async ({ page }) => {
    await page.goto(`/lobby/${ROOM_CODE}`);

    await page.getByRole("link", { name: "← Retour" }).click();

    await expect(page).toHaveURL(/\/join$/);
});
