import { expect, type Page, test } from "@playwright/test";

const API = "http://localhost:3000";
const PIXEL_PNG = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64",
);

const account = (patch: Record<string, unknown> = {}) => ({
    id: "1",
    email: "alice@example.com",
    pseudo: "Alice",
    avatarUrl: null,
    role: "PLAYER",
    ...patch,
});

async function mockProfileApi(page: Page) {
    let current = account();
    await page.route(`${API}/auth/me`, (route) => route.fulfill({ json: current }));
    await page.route(`${API}/me`, async (route) => {
        const { pseudo } = route.request().postDataJSON();
        if (pseudo === "Bob") {
            return route.fulfill({
                status: 409,
                json: { error: { code: "PSEUDO_TAKEN", message: "Ce pseudo est déjà pris" } },
            });
        }
        current = account({ pseudo });
        return route.fulfill({ json: current });
    });
    await page.route(`${API}/me/avatar`, (route) => {
        current = account({
            pseudo: current.pseudo,
            avatarUrl: route.request().method() === "POST" ? "/avatars/a.webp" : null,
        });
        return route.fulfill({ json: current });
    });
}

test("a player changes their pseudo and photo", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await mockProfileApi(page);
    await page.goto("/profile");

    const pseudo = page.getByLabel("Pseudo", { exact: true });
    await pseudo.fill("Bob");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByRole("alert")).toHaveText("Ce pseudo est déjà pris");

    await pseudo.fill("Alicia");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByText("Pseudo enregistré.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Menu du compte de Alicia" })).toBeVisible();

    await page
        .getByLabel("Fichier de la photo de profil")
        .setInputFiles({ name: "a.png", mimeType: "image/png", buffer: PIXEL_PNG });
    await expect(page.getByAltText("Aperçu de ton nouvel avatar")).toBeVisible();
    await page.getByRole("button", { name: "Envoyer", exact: true }).click();
    await expect(page.getByRole("button", { name: "Supprimer la photo" })).toBeVisible();

    await page.getByRole("button", { name: "Supprimer la photo" }).click();
    await expect(page.getByRole("button", { name: "Choisir une photo" })).toBeVisible();
    const save = await page.getByRole("button", { name: "Enregistrer" }).boundingBox();
    expect(save && save.x + save.width).toBeLessThanOrEqual(390);
});
