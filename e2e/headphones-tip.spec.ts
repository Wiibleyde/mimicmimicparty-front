import { expect, type Page, test } from "@playwright/test";

const ROOM_CODE = "12345";
const ADMISSION = {
    code: ROOM_CODE,
    playerId: "p1",
    hostId: "p1",
    players: [{ id: "p1", nickname: "Alice" }],
    token: "token-1",
};
const TIP_DURATION_MS = 5000;

const VIEWPORTS = [
    { name: "desktop", viewport: { width: 1280, height: 720 } },
    { name: "mobile", viewport: { width: 390, height: 844 } },
];

const tip = (page: Page) => page.getByText("Mets un casque");

async function passMicTest(page: Page) {
    await page.getByRole("button", { name: "Tester" }).click();
    await expect(page.getByRole("button", { name: "Couper" })).toBeVisible();
}

for (const { name, viewport } of VIEWPORTS) {
    test.describe(`headphones tip (${name})`, () => {
        test.use({ viewport });

        test("joining a room still works while the tip is shown", async ({ page }) => {
            await page.route(`**/rooms/${ROOM_CODE}`, (route) =>
                route.fulfill({
                    status: 200,
                    json: { code: ROOM_CODE, capacity: 8, hostNickname: "Host", players: [] },
                }),
            );
            await page.route(`**/rooms/${ROOM_CODE}/join`, (route) =>
                route.fulfill({ status: 201, json: ADMISSION }),
            );
            await page.goto("/join");
            await expect(tip(page)).toBeVisible();

            await page.getByRole("textbox", { name: "Code de la salle" }).fill(ROOM_CODE);
            await page.getByRole("button", { name: "Continuer" }).click();
            await page.getByLabel("Ton pseudo").fill("Alice");
            await page.getByRole("button", { name: "Continuer" }).click();
            await passMicTest(page);
            await page.getByRole("button", { name: "Rejoindre la partie" }).click();

            await expect(page).toHaveURL(new RegExp(`/lobby/${ROOM_CODE}`));
        });

        test("creating a room still works while the tip is shown", async ({ page }) => {
            await page.route("**/rooms/create", (route) =>
                route.fulfill({ status: 201, json: ADMISSION }),
            );
            await page.goto("/create");
            await expect(tip(page)).toBeVisible();

            await page.getByLabel("Ton pseudo").fill("Alice");
            await passMicTest(page);
            await page.getByRole("button", { name: "Créer la salle" }).click();

            await expect(page).toHaveURL(new RegExp(`/lobby/${ROOM_CODE}`));
        });
    });
}

test("the tip disappears on its own", async ({ page }) => {
    await page.goto("/join");
    await expect(tip(page)).toBeVisible();

    await expect(tip(page)).toBeHidden({ timeout: TIP_DURATION_MS + 2000 });
});

test("the tip does not come back once headphones are confirmed", async ({ page }) => {
    await page.goto("/join");
    await page.getByRole("button", { name: "J'utilise un casque" }).click();
    await expect(tip(page)).toBeHidden();

    await page.reload();
    await expect(page.getByRole("heading", { name: "Rejoindre une salle" })).toBeVisible();
    await expect(tip(page)).toBeHidden();
});
