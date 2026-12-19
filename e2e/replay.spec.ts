import { expect, test } from "@playwright/test";
import { openLobbyAsHost, ROUND, SOUND_FILE, send, serveSound } from "./support/lobby-socket.ts";

const TAKE_URL = "/rooms/12345/rounds/r1/takes/p2.mp3";

test("the host replays the best take, alone then for the whole room", async ({ page }) => {
    await serveSound(page);
    await page.route(`**${TAKE_URL}`, (route) =>
        route.fulfill({ status: 200, contentType: "audio/mpeg", body: SOUND_FILE }),
    );
    const { received, sockets } = await openLobbyAsHost(page, () => {});

    await page
        .getByRole("checkbox", { name: "Garder mes meilleures imitations pour le replay" })
        .click();
    await expect
        .poll(() => received.filter(({ type }) => type === "keep_takes").at(-1)?.payload)
        .toEqual({ keep: false });

    const [ws] = sockets;
    if (!ws) throw new Error("WebSocket not opened");
    send(ws, {
        type: "phase_changed",
        payload: { phase: "finished", round: ROUND, deadline: null },
    });
    send(ws, {
        type: "replay_takes",
        payload: {
            takes: [
                {
                    roundId: "r1",
                    roundIndex: 0,
                    soundId: "s1",
                    soundUrl: ROUND.soundUrl,
                    playerId: "p2",
                    score: 82,
                    takeUrl: TAKE_URL,
                },
            ],
        },
    });

    await page.getByRole("button", { name: "Lecture" }).click();
    await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
    await expect(page.getByText("Son original")).toBeVisible();
    await page.getByRole("button", { name: "Pause" }).click();

    await page.getByRole("checkbox", { name: "Lire pour toute la salle" }).click();
    await page.getByRole("button", { name: "Lecture" }).click();
    await expect
        .poll(() => received.find(({ type }) => type === "replay_control")?.payload)
        .toMatchObject({ roundId: "r1", playerId: "p2", playing: true });
    send(ws, {
        type: "replay_state",
        payload: { roundId: "r1", playerId: "p2", positionMs: 0, startAt: Date.now() },
    });
    await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
});
