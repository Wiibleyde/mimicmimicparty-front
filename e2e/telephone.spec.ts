import { expect, type Page, test, type WebSocketRoute } from "@playwright/test";
import {
    type ClientMessage,
    openLobbyAsHost,
    ROUND,
    readyMessages,
    SOUND_FILE,
    send,
    serveSound,
} from "./support/lobby-socket.ts";

const TAKE_URL = "/rooms/12345/rounds/r1/takes/p2.mp3";

const link = (playerId: string, overrides: Record<string, unknown> = {}) => ({
    playerId,
    sourcePlayerId: null,
    status: "waiting",
    takeUrl: null,
    originalScore: null,
    previousScore: null,
    ...overrides,
});

const chainRound = (chain: Record<string, unknown>, overrides: Record<string, unknown> = {}) => ({
    ...ROUND,
    mode: "telephone",
    chain: { activePlayerId: null, sourceUrl: null, links: [], ...chain },
    ...overrides,
});

function phase(ws: WebSocketRoute, name: string, round: unknown) {
    send(ws, {
        type: "phase_changed",
        payload: { phase: name, round, deadline: Date.now() + 8_000 },
    });
}

async function openChainLobby(page: Page) {
    const lobby = await openLobbyAsHost(page, () => {});
    await expect(page.getByText("Lancer la partie")).toBeVisible();
    const [ws] = lobby.sockets;
    if (!ws) throw new Error("WebSocket not opened");
    send(ws, {
        type: "settings_updated",
        payload: { packIds: [], mode: "telephone", voiceChatMode: "between_rounds" },
    });
    return { ...lobby, ws };
}

test("the host picks the Téléphone arabe and cannot start it with two players", async ({
    page,
}) => {
    const { received, sockets } = await openLobbyAsHost(page, () => {});
    await page.getByRole("button", { name: /Téléphone arabe/ }).click();
    await expect
        .poll(() => received.filter((message: ClientMessage) => message.type === "update_settings"))
        .toEqual([{ type: "update_settings", payload: { mode: "telephone" } }]);

    const [ws] = sockets;
    if (!ws) throw new Error("WebSocket not opened");
    send(ws, {
        type: "settings_updated",
        payload: { packIds: [], mode: "telephone", voiceChatMode: "between_rounds" },
    });
    await expect(page.getByRole("button", { name: "Lancer la partie" })).toBeDisabled();
    await expect(page.getByText(/il faut au moins 3 joueurs/)).toBeVisible();
});

test("a waiting player follows the chain without loading the source", async ({ page }) => {
    let sourceRequests = 0;
    await page.route(`**${TAKE_URL}`, (route) => {
        sourceRequests++;
        return route.fulfill({ status: 200, contentType: "audio/mpeg", body: SOUND_FILE });
    });
    const { ws, received } = await openChainLobby(page);

    phase(
        ws,
        "listening",
        chainRound(
            {
                activePlayerId: "p2",
                sourceUrl: TAKE_URL,
                links: [
                    link("p3", { status: "done" }),
                    link("p2", { sourcePlayerId: "p3", status: "active" }),
                    link("p1"),
                ],
            },
            { startAt: Date.now() },
        ),
    );

    await expect(page.getByText("Bob écoute la prise de", { exact: false })).toBeVisible();
    await expect(page.getByRole("list", { name: "La chaîne" })).toBeVisible();
    await expect(page.getByText("C'est bientôt ton tour.")).toBeVisible();
    expect(sourceRequests).toBe(0);
    expect(readyMessages(received as ClientMessage[])).toEqual([]);
});

test("the active player loads the previous take and reports ready", async ({ page }) => {
    await serveSound(page);
    await page.route(`**${TAKE_URL}`, (route) =>
        route.fulfill({ status: 200, contentType: "audio/mpeg", body: SOUND_FILE }),
    );
    const { ws, received } = await openChainLobby(page);
    const takeRequest = page.waitForRequest(`**${TAKE_URL}`);

    phase(
        ws,
        "loading",
        chainRound({
            activePlayerId: "p1",
            sourceUrl: TAKE_URL,
            links: [
                link("p2", { status: "done" }),
                link("p1", { sourcePlayerId: "p2", status: "active" }),
            ],
        }),
    );

    await takeRequest;
    await expect
        .poll(() => readyMessages(received))
        .toEqual([{ type: "ready", payload: { roundId: "r1" } }]);
    await expect(page.getByText("Son prêt. C'est ton tour !")).toBeVisible();
});

test("the chain reveal shows each link score and the drift curve", async ({ page }) => {
    await serveSound(page);
    await page.route(`**${TAKE_URL}`, (route) =>
        route.fulfill({ status: 200, contentType: "audio/mpeg", body: SOUND_FILE }),
    );
    const { ws } = await openChainLobby(page);

    phase(
        ws,
        "reveal",
        chainRound(
            {
                links: [
                    link("p2", {
                        status: "done",
                        takeUrl: TAKE_URL,
                        originalScore: 72,
                        previousScore: 72,
                    }),
                    link("p1", { sourcePlayerId: "p2", status: "done" }),
                ],
            },
            {
                revealOrder: ["p2", "p1"],
                revealedPlayerId: "p2",
                takeUrl: TAKE_URL,
                revealedScore: { total: 72, pitch: 80, rhythm: 50 },
                revealedTotal: 72,
                scores: { p2: 72 },
            },
        ),
    );

    await expect(page.getByText("Prise de Bob", { exact: true })).toBeVisible();
    await expect(page.getByText("Jugée sur le son original", { exact: false })).toBeVisible();
    await expect(page.getByRole("img", { name: /Courbe de dérive : 100, 72/ })).toBeVisible();
    await expect(page.getByRole("button", { name: "Réécouter la prise de Bob" })).toBeEnabled();
});
