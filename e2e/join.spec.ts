import { expect, type Page, test } from "@playwright/test";

const ROOM_CODE = "12345";
const JOIN_URL = `**/rooms/${ROOM_CODE}/join`;

async function fillForm(page: Page, code: string, pseudo: string) {
    await page.getByRole("textbox", { name: "Code de la salle" }).fill(code);
    await page.getByLabel("Ton pseudo").fill(pseudo);
    await page.getByRole("button", { name: "Tester" }).click();
    await expect(page.getByRole("button", { name: "Couper" })).toBeVisible();
}

test.beforeEach(async ({ page }) => {
    await page.goto("/join");
});

test("the submit button stays disabled until the code, the nickname and the mic test are done", async ({
    page,
}) => {
    const submit = page.getByRole("button", { name: "Rejoindre" });
    await expect(submit).toBeDisabled();

    await page.getByRole("textbox", { name: "Code de la salle" }).fill("123");
    await page.getByLabel("Ton pseudo").fill("Alice");
    await expect(submit).toBeDisabled();

    await page.getByRole("textbox", { name: "Code de la salle" }).fill(ROOM_CODE);
    await expect(submit).toBeDisabled();

    await page.getByRole("button", { name: "Tester" }).click();
    await expect(page.getByRole("button", { name: "Couper" })).toBeVisible();
    await expect(submit).toBeEnabled();
});

test("an invitation link shows the invitation view with the room code", async ({ page }) => {
    await page.goto(`/join?code=${ROOM_CODE}`);

    await expect(page.getByText("Invitation", { exact: true })).toBeVisible();
    await expect(page.getByText(`Salle ${ROOM_CODE}`)).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Code de la salle" })).toHaveCount(0);
});

test("joining through an invitation link opens the lobby", async ({ page }) => {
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
    await page.goto(`/join?code=${ROOM_CODE}`);

    await page.getByLabel("Ton pseudo").fill("Alice");
    await page.getByRole("button", { name: "Tester" }).click();
    await expect(page.getByRole("button", { name: "Couper" })).toBeVisible();
    await page.getByRole("button", { name: "Rejoindre la partie" }).click();

    await expect(page).toHaveURL(new RegExp(`/lobby/${ROOM_CODE}`));
});

test("an unknown invitation link shows an invalid link message and a way out", async ({ page }) => {
    await page.route(JOIN_URL, (route) =>
        route.fulfill({
            status: 404,
            json: { error: { code: "ROOM_NOT_FOUND", message: "Room not found" } },
        }),
    );
    await page.goto(`/join?code=${ROOM_CODE}`);
    await page.getByLabel("Ton pseudo").fill("Alice");
    await page.getByRole("button", { name: "Tester" }).click();
    await expect(page.getByRole("button", { name: "Couper" })).toBeVisible();
    await page.getByRole("button", { name: "Rejoindre la partie" }).click();

    await expect(page.getByText("Lien invalide")).toBeVisible();
    await page.getByRole("button", { name: "← Retour" }).click();
    await expect(page).toHaveURL(/\/$/);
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
