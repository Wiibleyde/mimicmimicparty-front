import { expect, type Page, test, type WebSocketRoute } from "@playwright/test";

const ROOM_CODE = "12345";

const PLAYERS = [
    {
        id: "p1",
        nickname: "Alice",
        color: "chart-1",
        lobbyReady: false,
        connected: true,
        voiceMuted: false,
        cameraOn: false,
    },
    {
        id: "p2",
        nickname: "Bob",
        color: "chart-2",
        lobbyReady: true,
        connected: true,
        voiceMuted: false,
        cameraOn: false,
    },
];

const FINISHED_ROUND = {
    id: "r3",
    index: 2,
    total: 3,
    soundId: "s1",
    soundUrl: "/sounds/s1/playback.mp3",
    startAt: null,
    skippedIds: [],
    revealOrder: [],
    revealedPlayerId: null,
    takeUrl: null,
    revealedScore: null,
    revealedTotal: null,
    scores: { p1: 120, p2: 300 },
    mode: "classic",
    chain: null,
    mystery: null,
    vote: null,
};

type ClientMessage = { type: string; payload?: Record<string, unknown> };

function send(ws: WebSocketRoute, message: unknown) {
    ws.send(JSON.stringify(message));
}

function finishGame(ws: WebSocketRoute) {
    send(ws, {
        type: "phase_changed",
        payload: { phase: "finished", round: FINISHED_ROUND, deadline: null },
    });
    send(ws, {
        type: "leaderboard",
        payload: {
            entries: [
                { playerId: "p2", total: 300, bestRound: 300, rank: 1 },
                { playerId: "p1", total: 120, bestRound: 120, rank: 2 },
            ],
        },
    });
    send(ws, {
        type: "favorites",
        payload: { roundId: "r3", votes: { p1: 1 }, totals: { p1: 2, p2: 1 } },
    });
    send(ws, {
        type: "titles",
        payload: { titles: [{ id: "latest", playerIds: ["p1"] }] },
    });
}

function backToLobby(ws: WebSocketRoute) {
    send(ws, { type: "phase_changed", payload: { phase: "lobby", round: null, deadline: null } });
    send(ws, {
        type: "players_updated",
        payload: {
            hostId: "p1",
            players: PLAYERS.map((player) => ({ ...player, lobbyReady: false })),
        },
    });
}

async function openLobby(
    page: Page,
    self: (typeof PLAYERS)[number],
    onConnect: (ws: WebSocketRoute, connection: number) => void,
) {
    const received: ClientMessage[] = [];
    let connection = 0;
    await page.routeWebSocket(/\/ws\?(token=|rejoin)/, (ws) => {
        connection += 1;
        send(ws, { type: "welcome", payload: { clientId: self.id } });
        send(ws, { type: "players_updated", payload: { hostId: "p1", players: PLAYERS } });
        ws.onMessage((raw) => {
            const message = JSON.parse(String(raw)) as ClientMessage;
            received.push(message);
            if (message.type === "ping") {
                send(ws, {
                    type: "pong",
                    payload: { ts: message.payload?.ts, serverTs: Date.now() },
                });
            }
            if (message.type === "play_again") backToLobby(ws);
        });
        onConnect(ws, connection);
    });
    await page.addInitScript(
        ({ code, player }) => {
            sessionStorage.setItem(
                `lobby-session:${code}`,
                JSON.stringify({
                    pseudo: player.nickname,
                    color: player.color,
                    token: "token-1",
                    sessionToken: "session-1",
                    playerId: player.id,
                    hostId: "p1",
                }),
            );
            sessionStorage.setItem(`lobby-ready:${code}:${player.id}`, String(player.lobbyReady));
        },
        { code: ROOM_CODE, player: self },
    );
    await page.goto(`/lobby/${ROOM_CODE}`);
    return received;
}

test("the host sees the final ranking and plays again", async ({ page }) => {
    const received = await openLobby(page, PLAYERS[0], (ws) => {
        finishGame(ws);
        send(ws, {
            type: "error",
            payload: { code: "GAME_ALREADY_STARTED", message: "La partie est déjà lancée" },
        });
    });

    await expect(page.getByRole("heading", { name: "Bob gagne la partie !" })).toBeVisible();
    const podium = page.getByRole("list", { name: "Podium" });
    await expect(podium.getByText("Alice (toi)")).toBeVisible();
    await expect(podium.getByText("300 pts")).toBeVisible();
    await expect(podium.getByText("Le plus en retard")).toBeVisible();
    await expect(page.getByText("Coup de cœur du public : Alice (2 votes)")).toBeVisible();

    await page.getByRole("button", { name: "Rejouer" }).click();

    await expect(page.getByRole("button", { name: "Lancer la partie" })).toBeVisible();
    expect(received.filter((message) => message.type === "play_again")).toHaveLength(1);
    await expect(page.getByText("Impossible de lancer la partie")).toHaveCount(0);
});

test("a guest is no longer ready once the host plays again", async ({ page }) => {
    let socket: WebSocketRoute | undefined;
    await openLobby(page, PLAYERS[1], (ws) => {
        socket = ws;
        finishGame(ws);
        send(ws, {
            type: "error",
            payload: { code: "GAME_ALREADY_STARTED", message: "La partie est déjà lancée" },
        });
    });

    await expect(page.getByRole("heading", { name: "Tu gagnes la partie !" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Rejouer" })).toBeDisabled();
    await expect(page.getByText("Impossible de rejouer")).toHaveCount(0);

    if (!socket) throw new Error("WebSocket not opened");
    backToLobby(socket);

    await expect(page.getByRole("button", { name: "Je suis prêt·e" })).toBeVisible();
});

test("a guest reconnecting after the host played again lands back in the lobby", async ({
    page,
}) => {
    await openLobby(page, PLAYERS[1], (ws, connection) => {
        if (connection > 1) return;
        finishGame(ws);
        setTimeout(() => ws.close(), 500);
    });

    await expect(page.getByRole("heading", { name: "Tu gagnes la partie !" })).toBeVisible();

    await expect(page.getByRole("button", { name: "Je suis prêt·e" })).toBeVisible({
        timeout: 15_000,
    });
});
