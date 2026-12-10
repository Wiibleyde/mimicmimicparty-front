import { expect, test } from "@playwright/test";
import {
    openLobbyAsHost,
    ROUND,
    readyMessages,
    SOUND_URL,
    send,
    serveSound,
} from "./support/lobby-socket.ts";

const WHEEL_MS = 6_000;
const DECODE_MARGIN_MS = 500;

test("the wheel lands on the drawn rule, preloads the sound and waits for loading to be ready", async ({
    page,
}) => {
    await serveSound(page);
    const { received, sockets } = await openLobbyAsHost(page, (ws) => {
        const startAt = Date.now() - WHEEL_MS + 1_000;
        send(ws, { type: "game_started" });
        send(ws, {
            type: "phase_changed",
            payload: {
                phase: "wheel",
                round: { ...ROUND, startAt },
                deadline: startAt + WHEEL_MS,
            },
        });
    });

    const soundServed = page.waitForResponse(`**${SOUND_URL}`);
    await page.getByRole("button", { name: "Lancer la partie" }).click();

    await expect(page.getByRole("img", { name: "Roue des bonus et sabotages" })).toBeVisible();
    await expect(page.getByText("Le son résonne : à toi de retrouver l'original.")).toBeVisible();
    await soundServed;
    await page.waitForTimeout(DECODE_MARGIN_MS);
    const loadingSentAt = received.length;

    const [socket] = sockets;
    if (!socket) throw new Error("no socket");
    send(socket, {
        type: "phase_changed",
        payload: {
            phase: "loading",
            round: ROUND,
            deadline: Date.now() + 15_000,
        },
    });

    await expect
        .poll(() => readyMessages(received.slice(loadingSentAt)))
        .toEqual([{ type: "ready", payload: { roundId: "r1" } }]);
    expect(readyMessages(received.slice(0, loadingSentAt))).toEqual([]);
});
