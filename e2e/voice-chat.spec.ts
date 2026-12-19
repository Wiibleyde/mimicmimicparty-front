import { expect, test } from "@playwright/test";
import { openLobbyAsHost, ROUND, send, serveSound } from "./support/lobby-socket.ts";

test("le chat vocal est absent sans annonce du serveur, puis suit les phases", async ({ page }) => {
    await serveSound(page);
    const { sockets, received } = await openLobbyAsHost(page, () => {});
    await expect(page.getByText("Lancer la partie")).toBeVisible();
    const join = page.getByRole("button", { name: "Rejoindre le vocal" });
    await expect(join).toBeHidden();

    const ws = sockets.at(-1);
    if (!ws) throw new Error("no socket");
    send(ws, { type: "voice_state", payload: { open: true } });
    await expect(join).toBeVisible();

    await page.route("**/voice/token", (route) =>
        route.fulfill({ json: { url: "ws://localhost:1", token: "jeton" } }),
    );
    await join.click();
    await expect(page.getByRole("alert")).toContainText("Le chat vocal ne répond pas");

    await page.getByRole("button", { name: "Désactivé" }).click();
    expect(received.at(-1)).toEqual({
        type: "update_settings",
        payload: { voiceChatMode: "off" },
    });
    await expect(join).toBeHidden();

    await page.getByRole("button", { name: "Entre les manches" }).click();
    send(ws, { type: "voice_state", payload: { open: false } });
    send(ws, {
        type: "phase_changed",
        payload: { phase: "wheel", round: ROUND, deadline: Date.now() + 8_000 },
    });
    await expect(page.getByText("Chat coupé pendant la roue.").first()).toBeAttached();
});
