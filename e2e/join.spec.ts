import { expect, type Page, test } from "@playwright/test";

const ROOM_CODE = "12345";
const JOIN_URL = `**/rooms/${ROOM_CODE}/join`;

async function fillForm(page: Page, code: string, pseudo: string) {
    await page.getByRole("textbox", { name: "Code de la salle" }).fill(code);
    await page.getByLabel("Ton pseudo").fill(pseudo);
}

test.beforeEach(async ({ page }) => {
    await page.goto("/join");
});

test("the submit button stays disabled until the code and the nickname are filled", async ({
    page,
}) => {
    const submit = page.getByRole("button", { name: "Rejoindre" });
    await expect(submit).toBeDisabled();

    await page.getByRole("textbox", { name: "Code de la salle" }).fill("123");
    await page.getByLabel("Ton pseudo").fill("Alice");
    await expect(submit).toBeDisabled();

    await page.getByRole("textbox", { name: "Code de la salle" }).fill(ROOM_CODE);
    await expect(submit).toBeEnabled();
});

test("an invitation link prefills the room code", async ({ page }) => {
    await page.goto(`/join?code=${ROOM_CODE}`);

    await expect(page.getByRole("textbox", { name: "Code de la salle" })).toHaveValue(ROOM_CODE);
});

test("joining an existing room opens the lobby", async ({ page }) => {
    await page.route(JOIN_URL, (route) =>
        route.fulfill({
            status: 201,
            json: {
                code: ROOM_CODE,
                playerId: "p2",
                hostId: "p1",
                players: [
                    { id: "p1", nickname: "Host" },
                    { id: "p2", nickname: "Alice" },
                ],
                token: "token-1",
            },
        }),
    );

    await fillForm(page, ROOM_CODE, "Alice");
    await page.getByRole("button", { name: "Rejoindre" }).click();

    await expect(page).toHaveURL(new RegExp(`/lobby/${ROOM_CODE}`));
});

test("an unknown room code shows an error", async ({ page }) => {
    await page.route(JOIN_URL, (route) =>
        route.fulfill({
            status: 404,
            json: { error: { code: "ROOM_NOT_FOUND", message: "Room not found" } },
        }),
    );

    await fillForm(page, ROOM_CODE, "Alice");
    await page.getByRole("button", { name: "Rejoindre" }).click();

    await expect(page.getByText("Code introuvable")).toBeVisible();
    await expect(page).toHaveURL(/\/join$/);
});

test("an unreachable server shows a connection error", async ({ page }) => {
    await page.route(JOIN_URL, (route) => route.abort());

    await fillForm(page, ROOM_CODE, "Alice");
    await page.getByRole("button", { name: "Rejoindre" }).click();

    await expect(page.getByText("Connexion impossible")).toBeVisible();
});

test("a full room replaces the form with the room full screen", async ({ page }) => {
    await page.route(JOIN_URL, (route) =>
        route.fulfill({
            status: 409,
            json: { error: { code: "ROOM_FULL", message: "Room is full" } },
        }),
    );

    await fillForm(page, ROOM_CODE, "Alice");
    await page.getByRole("button", { name: "Rejoindre" }).click();

    await expect(page.getByRole("heading", { name: "La salle est pleine" })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Code de la salle" })).toHaveCount(0);
});

test("a started game replaces the form with the game started screen", async ({ page }) => {
    await page.route(JOIN_URL, (route) =>
        route.fulfill({
            status: 409,
            json: { error: { code: "GAME_STARTED", message: "Game already started" } },
        }),
    );

    await fillForm(page, ROOM_CODE, "Alice");
    await page.getByRole("button", { name: "Rejoindre" }).click();

    await expect(page.getByRole("heading", { name: "La partie a déjà commencé" })).toBeVisible();
});

test("a taken nickname shows an error under the nickname field", async ({ page }) => {
    await page.route(JOIN_URL, (route) =>
        route.fulfill({
            status: 409,
            json: { error: { code: "NICKNAME_TAKEN", message: "Nickname already taken" } },
        }),
    );

    await fillForm(page, ROOM_CODE, "Alice");
    await page.getByRole("button", { name: "Rejoindre" }).click();

    await expect(page.getByText("Nickname already taken")).toBeVisible();

    await page.getByLabel("Ton pseudo").fill("Alice2");
    await expect(page.getByText("Nickname already taken")).toHaveCount(0);
});

test("an unexpected server error shows its message in a banner", async ({ page }) => {
    await page.route(JOIN_URL, (route) =>
        route.fulfill({
            status: 400,
            json: { error: { code: "INVALID_REQUEST", message: "Nickname is invalid" } },
        }),
    );

    await fillForm(page, ROOM_CODE, "Alice");
    await page.getByRole("button", { name: "Rejoindre" }).click();

    await expect(page.getByText("Nickname is invalid")).toBeVisible();
});

test("editing the room code clears the unknown room error", async ({ page }) => {
    await page.route(JOIN_URL, (route) =>
        route.fulfill({
            status: 404,
            json: { error: { code: "ROOM_NOT_FOUND", message: "Room not found" } },
        }),
    );

    await fillForm(page, ROOM_CODE, "Alice");
    await page.getByRole("button", { name: "Rejoindre" }).click();
    await expect(page.getByText("Code introuvable")).toBeVisible();

    await page.getByRole("textbox", { name: "Code de la salle" }).fill("1234");

    await expect(page.getByText("Code introuvable")).toHaveCount(0);
});

test("an invitation link keeps a leading zero", async ({ page }) => {
    await page.goto("/join?code=01234");

    await expect(page.getByRole("textbox", { name: "Code de la salle" })).toHaveValue("01234");
});

test("an incomplete invitation code is prefilled but cannot be submitted", async ({ page }) => {
    await page.goto("/join?code=123");
    await page.getByLabel("Ton pseudo").fill("Alice");

    await expect(page.getByRole("textbox", { name: "Code de la salle" })).toHaveValue("123");
    await expect(page.getByRole("button", { name: "Rejoindre" })).toBeDisabled();
});

test("an invalid invitation code is ignored", async ({ page }) => {
    for (const code of ["abcde", "123456"]) {
        await page.goto(`/join?code=${code}`);

        await expect(page.getByRole("textbox", { name: "Code de la salle" })).toHaveValue("");
    }
});

test("the back link returns to the home page", async ({ page }) => {
    await page.getByRole("link", { name: "← Retour" }).click();

    await expect(page).toHaveURL(/\/$/);
});
