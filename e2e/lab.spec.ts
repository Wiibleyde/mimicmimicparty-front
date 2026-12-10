import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const SOUND_ID = "0b7e2429-9b5b-4844-83a1-ec353260dce0";
const AUDIO_FILE = readFileSync(new URL("../public/audio/original.mp3", import.meta.url));
const REFERENCE = JSON.parse(
    readFileSync(new URL("../src/test/fixtures/sound-features.json", import.meta.url), "utf8"),
)["glide-48k"];

test("records a solo take, scores it locally, then exports and re-imports the trial", async ({
    page,
}) => {
    const authorizations: (string | undefined)[] = [];
    await page.route("**/admin/sounds?*", (route) => {
        authorizations.push(route.request().headers().authorization);
        return route.fulfill({
            json: {
                items: [
                    {
                        id: SOUND_ID,
                        name: "Glissando",
                        durationMs: 2000,
                        active: true,
                        playbackUrl: `/sounds/${SOUND_ID}/playback.mp3`,
                    },
                ],
                total: 1,
            },
        });
    });
    await page.route(`**/admin/sounds/${SOUND_ID}/features`, (route) =>
        route.fulfill({ json: { features: REFERENCE } }),
    );
    await page.route(`**/sounds/${SOUND_ID}/playback.mp3`, (route) =>
        route.fulfill({ status: 200, contentType: "audio/mpeg", body: AUDIO_FILE }),
    );

    await page.goto("/lab");
    await page.getByLabel(/ADMIN_API_KEY/).fill("secret");
    await page.getByRole("button", { name: "Ouvrir le lab" }).click();
    await page.getByLabel("Son à imiter").selectOption(SOUND_ID);
    await expect(page.getByTestId("reference-pitch").first()).toBeVisible();

    await page.getByRole("button", { name: "Commencer la prise" }).click();
    await expect(page.getByRole("button", { name: "Arrêter la prise" })).toBeVisible();
    await page.waitForTimeout(1200);
    await page.getByRole("button", { name: "Arrêter la prise" }).click();

    await expect(page.getByTestId("lab-total")).toHaveText(/^\d+$/);
    expect(authorizations).toEqual(["Bearer secret"]);

    const tolerance = page.getByLabel("Tolérance du rythme");
    await tolerance.focus();
    await page.keyboard.press("Home");
    await expect(page.getByText("20 ms", { exact: true })).toBeVisible();

    const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.getByRole("button", { name: "Exporter l'essai (JSON)" }).click(),
    ]);
    const path = await download.path();
    const trial = JSON.parse(readFileSync(path, "utf8"));
    expect(trial).toMatchObject({
        version: 1,
        sound: { id: SOUND_ID, name: "Glissando" },
        params: { toleranceMs: 20, maxErrorSemitones: 3, yinThreshold: 0.1 },
        reference: REFERENCE,
    });
    expect(trial.imitation.hopMs).toBe(20);
    expect(trial.score.total).toBe(Number(await page.getByTestId("lab-total").textContent()));

    await page.getByRole("button", { name: "Valeurs du jeu" }).click();
    await page.getByLabel("Importer un essai").setInputFiles(path);
    await expect(page.getByText(/^Essai importé : Glissando/)).toBeVisible();
    await expect(page.getByText("20 ms", { exact: true })).toBeVisible();
    await expect(page.getByLabel("Seuil de clarté")).toBeDisabled();
    await expect(page.getByTestId("lab-total")).toHaveText(String(trial.score.total));
});

test("explains that the back refused the key", async ({ page }) => {
    await page.route("**/admin/sounds?*", (route) =>
        route.fulfill({
            status: 401,
            json: { error: { code: "UNAUTHORIZED", message: "Clé admin absente ou invalide" } },
        }),
    );

    await page.goto("/lab");
    await page.getByLabel(/ADMIN_API_KEY/).fill("wrong");
    await page.getByRole("button", { name: "Ouvrir le lab" }).click();

    await expect(page.getByText("Clé admin refusée.")).toBeVisible();
});
