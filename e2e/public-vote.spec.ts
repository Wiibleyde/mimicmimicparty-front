import { expect, type Page, test, type WebSocketRoute } from "@playwright/test";
import { type ClientMessage, ROUND, send } from "./support/lobby-socket.ts";

const VOTE = {
    status: "open",
    candidates: [
        { playerId: "p1", takeUrl: null },
        { playerId: "p2", takeUrl: null },
    ],
    counts: { p1: 1, p2: 1 },
    winnerIds: [] as string[],
};

function sendVote(ws: WebSocketRoute, phase: string, vote: Record<string, unknown> = {}) {
    send(ws, {
        type: "phase_changed",
        payload: {
            phase,
            deadline: Date.now() + 30_000,
            round: { ...ROUND, mode: "public_vote", vote: { ...VOTE, ...vote } },
        },
    });
}

async function routeAudience(page: Page) {
    const sockets: WebSocketRoute[] = [];
    const received: ClientMessage[] = [];
    await page.routeWebSocket(/\/ws\/watch$/, (ws) => {
        sockets.push(ws);
        ws.onMessage((raw) => {
            const message = JSON.parse(String(raw)) as ClientMessage;
            if (message.type === "ping") {
                send(ws, {
                    type: "pong",
                    payload: { ts: message.payload?.ts, serverTs: Date.now() },
                });
                return;
            }
            received.push(message);
            if (message.type === "vote") {
                send(ws, { type: "vote_recorded", payload: message.payload });
                return;
            }
            send(ws, { type: "welcome", payload: { clientId: "c1" } });
            send(ws, {
                type: "players_updated",
                payload: {
                    hostId: "p1",
                    players: [
                        { id: "p1", nickname: "Alice", color: "chart-1", connected: true },
                        { id: "p2", nickname: "Bob", color: "chart-2", connected: true },
                    ],
                },
            });
            send(ws, {
                type: "settings_updated",
                payload: { packIds: [], mode: "public_vote", voiceChatMode: "between_rounds" },
            });
            sendVote(ws, "voting");
        });
    });
    return { sockets, received };
}

test("a spectator joins, votes and changes the vote on a phone, without a microphone", async ({
    page,
}) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.addInitScript(
        "navigator.mediaDevices.getUserMedia = () => { document.title = 'mic requested'; return Promise.reject(new Error()); };",
    );
    await page.route("**/rooms/12345/watch", (route) =>
        route.fulfill({
            status: 201,
            json: { code: "12345", spectatorId: "s1", nickname: null, sessionToken: "session" },
        }),
    );
    const { sockets, received } = await routeAudience(page);
    await page.goto("/watch/12345");
    await page.getByRole("button", { name: "Regarder" }).click();

    await page.getByRole("button", { name: "Voter pour Bob" }).click();
    await expect(page.getByText("Vote enregistré pour Bob.", { exact: false })).toBeVisible();
    await page.getByRole("button", { name: "Voter pour Alice" }).click();
    await expect(page.getByText("Vote enregistré pour Alice.", { exact: false })).toBeVisible();
    expect(received.map(({ type }) => type)).toEqual(["rejoin", "vote", "vote"]);

    const [ws] = sockets;
    if (!ws) throw new Error("WebSocket not opened");
    send(ws, { type: "vote_update", payload: { roundId: "r1", counts: { p1: 3, p2: 1 } } });
    await expect(page.getByText("3 votes · 75 %")).toBeVisible();
    const overflow = await page.evaluate("document.documentElement.scrollWidth - innerWidth");
    expect(overflow).toBeLessThanOrEqual(0);
    expect(await page.title()).not.toBe("mic requested");
});

for (const colorScheme of ["light", "dark"] as const) {
    test(`the overlay is transparent, read-only and reconnects (${colorScheme})`, async ({
        page,
    }) => {
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize({ width: 1920, height: 1080 });
        const { sockets, received } = await routeAudience(page);
        await page.goto("/overlay/12345?token=secret");

        await expect(page.getByText("Le public vote")).toBeVisible();
        await expect(page.getByText("Manche 1 / 3", { exact: false })).toBeVisible();
        await expect(page.getByRole("button")).toHaveCount(0);
        await expect(page.getByRole("banner")).toHaveCount(0);

        const screenshot = await page.screenshot({ omitBackground: true });
        const cornerAlpha = await page.evaluate(`(async () => {
            const response = await fetch("data:image/png;base64,${screenshot.toString("base64")}");
            const image = await createImageBitmap(await response.blob());
            const context = new OffscreenCanvas(image.width, image.height).getContext("2d");
            context.drawImage(image, 0, 0);
            return context.getImageData(image.width - 5, image.height - 5, 1, 1).data[3];
        })()`);
        expect(cornerAlpha).toBe(0);

        await sockets[0]?.close();
        await expect.poll(() => sockets.length).toBe(2);
        const handshake = { type: "overlay", payload: { code: "12345", token: "secret" } };
        await expect.poll(() => received).toEqual([handshake, handshake]);

        const [, ws] = sockets;
        if (!ws) throw new Error("WebSocket not reopened");
        sendVote(ws, "results", { status: "closed", counts: { p1: 1, p2: 4 }, winnerIds: ["p2"] });
        await expect(page.getByText("Bob remporte le vote du public")).toBeVisible();
    });
}
