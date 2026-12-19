import { expect, type Page, test } from "@playwright/test";

const ROOM_CODE = "12345";
const PREVIEW_URL = `**/rooms/${ROOM_CODE}`;
const JOIN_URL = `**/rooms/${ROOM_CODE}/join`;
const PREVIEW = {
    code: ROOM_CODE,
    capacity: 8,
    hostNickname: "Host",
    players: [{ nickname: "Host", color: "chart-1" }],
};
const ADMISSION = {
    code: ROOM_CODE,
    playerId: "p2",
    hostId: "p1",
    players: [
        { id: "p1", nickname: "Host", color: "chart-1" },
        { id: "p2", nickname: "Alice", color: "chart-2" },
    ],
    token: "token-1",
    sessionToken: "session-1",
};

const continueButton = (page: Page) => page.getByRole("button", { name: "Continuer" });

async function enterCode(page: Page, code: string) {
    await page.getByRole("textbox", { name: "Code de la salle" }).fill(code);
    await continueButton(page).click();
}

async function fillProfileAndMic(page: Page, pseudo: string) {
    await page.getByLabel("Ton pseudo").fill(pseudo);
    await continueButton(page).click();
    await page.getByRole("button", { name: "Tester" }).click();
    await expect(page.getByRole("button", { name: "Couper" })).toBeVisible();
}

test.beforeEach(async ({ page }) => {
    await page.route(PREVIEW_URL, (route) => route.fulfill({ status: 200, json: PREVIEW }));
    await page.goto("/join");
});

test("each step unlocks the next one: code, profile, then mic test", async ({ page }) => {
    await expect(continueButton(page)).toBeDisabled();
    await page.getByRole("textbox", { name: "Code de la salle" }).fill("123");
    await expect(continueButton(page)).toBeDisabled();
    await enterCode(page, ROOM_CODE);

    await expect(page.getByText(`Salle ${ROOM_CODE} de Host · 1/8 joueurs`)).toBeVisible();
    await expect(page.getByRole("radio", { name: "Rose (déjà prise)" })).toBeDisabled();
    await expect(continueButton(page)).toBeDisabled();
    await page.getByLabel("Ton pseudo").fill("Alice");
    await continueButton(page).click();

    const submit = page.getByRole("button", { name: "Rejoindre la partie" });
    await expect(submit).toBeDisabled();
    await page.getByRole("button", { name: "Tester" }).click();
    await expect(page.getByRole("button", { name: "Couper" })).toBeVisible();
    await expect(submit).toBeEnabled();
});

test("an invitation link skips the code step", async ({ page }) => {
    await page.goto(`/join?code=${ROOM_CODE}`);

    await expect(page.getByText("Invitation", { exact: true })).toBeVisible();
    await expect(page.getByText(`Salle ${ROOM_CODE} de Host · 1/8 joueurs`)).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Code de la salle" })).toHaveCount(0);
});

test("joining through an invitation link opens the lobby", async ({ page }) => {
    await page.route(JOIN_URL, (route) => route.fulfill({ status: 201, json: ADMISSION }));
    await page.goto(`/join?code=${ROOM_CODE}`);

    await fillProfileAndMic(page, "Alice");
    await page.getByRole("button", { name: "Rejoindre la partie" }).click();

    await expect(page).toHaveURL(new RegExp(`/lobby/${ROOM_CODE}`));
});

test("an unknown invitation link shows an invalid link message and a way out", async ({ page }) => {
    await page.route(PREVIEW_URL, (route) =>
        route.fulfill({
            status: 404,
            json: { error: { code: "ROOM_NOT_FOUND", message: "Room not found" } },
        }),
    );
    await page.goto(`/join?code=${ROOM_CODE}`);

    await expect(page.getByText("Lien invalide")).toBeVisible();
    await page.getByRole("button", { name: "← Retour" }).click();
    await expect(page).toHaveURL(/\/$/);
});

test("joining an existing room opens the lobby", async ({ page }) => {
    await page.route(JOIN_URL, (route) => route.fulfill({ status: 201, json: ADMISSION }));

    await enterCode(page, ROOM_CODE);
    await fillProfileAndMic(page, "Alice");
    await page.getByRole("button", { name: "Rejoindre la partie" }).click();

    await expect(page).toHaveURL(new RegExp(`/lobby/${ROOM_CODE}`));
});

test("a color taken in the meantime sends the player back to the profile step", async ({
    page,
}) => {
    await page.route(JOIN_URL, (route) =>
        route.fulfill({
            status: 409,
            json: { error: { code: "COLOR_TAKEN", message: "Cette couleur est déjà prise" } },
        }),
    );

    await enterCode(page, ROOM_CODE);
    await fillProfileAndMic(page, "Alice");
    await page.getByRole("button", { name: "Rejoindre la partie" }).click();

    await expect(page.getByText("Cette couleur est déjà prise")).toBeVisible();
    await expect(page.getByLabel("Ton pseudo")).toHaveValue("Alice");
});

test("an unknown room code shows an error", async ({ page }) => {
    await page.route(PREVIEW_URL, (route) =>
        route.fulfill({
            status: 404,
            json: { error: { code: "ROOM_NOT_FOUND", message: "Room not found" } },
        }),
    );

    await enterCode(page, ROOM_CODE);

    await expect(page.getByText("Code introuvable")).toBeVisible();
    await expect(page).toHaveURL(/\/join$/);
});

test("an unreachable server shows a connection error", async ({ page }) => {
    await page.route(PREVIEW_URL, (route) => route.abort());

    await enterCode(page, ROOM_CODE);

    await expect(page.getByText("Connexion impossible")).toBeVisible();
});
