import { readFileSync } from "node:fs";
import { expect, type Page, test, type WebSocketRoute } from "@playwright/test";

const ROOM_CODE = "12345";
const SOUND_URL = "/sounds/s1/playback.mp3";
const SOUND_FILE = readFileSync(new URL("../public/audio/original.mp3", import.meta.url));

const PLAYERS = [
    {
        id: "p1",
        nickname: "Alice",
        color: "chart-1",
        lobbyReady: false,
        connected: true,
    },
    {
        id: "p2",
        nickname: "Bob",
        color: "chart-2",
        lobbyReady: true,
        connected: true,
    },
];

const ROUND = {
    id: "r1",
    index: 0,
    total: 3,
    soundId: "s1",
    soundUrl: SOUND_URL,
    startAt: null,
    skippedIds: [],
    revealOrder: [],
    revealedPlayerId: null,
    takeUrl: null,
    revealedScore: null,
    scores: {},
};

type ClientMessage = { type: string; payload?: Record<string, unknown> };

function send(ws: WebSocketRoute, message: unknown) {
    ws.send(JSON.stringify(message));
}

function startLoading(ws: WebSocketRoute) {
    send(ws, { type: "game_started" });
    send(ws, {
        type: "phase_changed",
        payload: { phase: "loading", round: ROUND, deadline: Date.now() + 15_000 },
    });
    send(ws, {
        type: "ready_progress",
        payload: { roundId: "r1", ready: 0, total: 2 },
    });
}

async function openLobbyAsHost(page: Page, onStart: (ws: WebSocketRoute) => void) {
    const received: ClientMessage[] = [];
    const sockets: WebSocketRoute[] = [];
    await page.routeWebSocket(/\/ws\?(token=|rejoin)/, (ws) => {
        sockets.push(ws);
        send(ws, { type: "welcome", payload: { clientId: "p1" } });
        send(ws, {
            type: "players_updated",
            payload: { hostId: "p1", players: PLAYERS },
        });
        ws.onMessage((raw) => {
            const message = JSON.parse(String(raw)) as ClientMessage;
            received.push(message);
            if (message.type === "ping") {
                send(ws, {
                    type: "pong",
                    payload: { ts: message.payload?.ts, serverTs: Date.now() },
                });
            }
            if (message.type === "start_game") onStart(ws);
        });
    });
    await page.addInitScript((code) => {
        sessionStorage.setItem(
            `lobby-session:${code}`,
            JSON.stringify({
                pseudo: "Alice",
                color: "chart-1",
                token: "token-1",
                sessionToken: "session-1",
                playerId: "p1",
                hostId: "p1",
            }),
        );
    }, ROOM_CODE);
    await page.goto(`/lobby/${ROOM_CODE}`);
    return { received, sockets };
}

const readyMessages = (received: ClientMessage[]) =>
    received.filter((message) => message.type === "ready");

const serveSound = (page: Page) =>
    page.route(`**${SOUND_URL}`, (route) =>
        route.fulfill({ status: 200, contentType: "audio/mpeg", body: SOUND_FILE }),
    );

test("the host starts the game, preloads the sound and tells the server it is ready", async ({
    page,
}) => {
    await serveSound(page);
    let socket: WebSocketRoute | undefined;
    const { received } = await openLobbyAsHost(page, (ws) => {
        socket = ws;
        startLoading(ws);
    });

    await page.getByRole("button", { name: "Lancer la partie" }).click();

    await expect(page.getByRole("heading", { name: "Préparation de la manche" })).toBeVisible();
    await expect(page.getByText("Manche 1 / 3")).toBeVisible();
    await expect(page.getByRole("status")).toHaveText("Son prêt. On attend les autres joueurs…");
    await expect
        .poll(() => received.find((message) => message.type === "ready"))
        .toEqual({ type: "ready", payload: { roundId: "r1" } });

    if (!socket) throw new Error("start_game was not received");
    send(socket, {
        type: "ready_progress",
        payload: { roundId: "r1", ready: 1, total: 2 },
    });
    await expect(page.getByText("1 joueur prêt sur 2")).toBeVisible();

    send(socket, {
        type: "phase_changed",
        payload: {
            phase: "listening",
            round: { ...ROUND, startAt: Date.now() },
            deadline: null,
        },
    });
    await expect(page.getByText("Écoute bien.")).toBeVisible();
    await expect(page.getByRole("progressbar", { name: "Joueurs prêts" })).toBeHidden();
});

test("the host chooses the number of rounds and start_game carries it", async ({ page }) => {
    const { received } = await openLobbyAsHost(page, () => {});

    await expect(page.getByRole("status", { name: "3 manches" })).toBeVisible();
    await page.getByRole("button", { name: "Une manche de plus" }).click();
    await page.getByRole("button", { name: "Une manche de plus" }).click();
    await expect(page.getByRole("status", { name: "5 manches" })).toBeVisible();
    await page.getByRole("button", { name: "Lancer la partie" }).click();

    await expect
        .poll(() => received.find((message) => message.type === "start_game"))
        .toEqual({ type: "start_game", payload: { rounds: 5 } });
});

test("a refused start shows the server reason and lets the host try again", async ({ page }) => {
    await openLobbyAsHost(page, (ws) =>
        send(ws, {
            type: "error",
            payload: {
                code: "NOT_ENOUGH_SOUNDS",
                message: "Pas assez de sons actifs dans le catalogue : 2 pour 3 nécessaires",
            },
        }),
    );

    const start = page.getByRole("button", { name: "Lancer la partie" });
    await start.click();

    await expect(page.getByText("Impossible de lancer la partie")).toBeVisible();
    await expect(
        page.getByText(
            "Pas assez de sons actifs dans le catalogue : 2 pour 3 nécessaires. Réduis le nombre de manches.",
        ),
    ).toBeVisible();
    await expect(start).toBeEnabled();
});

test("a sound that fails to load can be retried", async ({ page }) => {
    let soundAvailable = false;
    await page.route(`**${SOUND_URL}`, (route) =>
        soundAvailable
            ? route.fulfill({
                  status: 200,
                  contentType: "audio/mpeg",
                  body: SOUND_FILE,
              })
            : route.fulfill({ status: 404 }),
    );
    const { received } = await openLobbyAsHost(page, startLoading);

    await page.getByRole("button", { name: "Lancer la partie" }).click();

    await expect(page.getByRole("alert")).toContainText("Impossible de charger le son");
    expect(received.some((message) => message.type === "ready")).toBe(false);

    soundAvailable = true;
    await page.getByRole("button", { name: "Réessayer" }).click();

    await expect(page.getByRole("status")).toHaveText("Son prêt. On attend les autres joueurs…");
    await expect.poll(() => received.some((message) => message.type === "ready")).toBe(true);
});

test("an unexpected error during the start unlocks the button without a banner", async ({
    page,
}) => {
    await openLobbyAsHost(page, (ws) =>
        send(ws, {
            type: "error",
            payload: {
                code: "INVALID_PHASE",
                message: "Action impossible dans cette phase",
            },
        }),
    );

    const start = page.getByRole("button", { name: "Lancer la partie" });
    await start.click();

    await expect(start).toBeEnabled();
    await expect(page.getByText("Impossible de lancer la partie")).toBeHidden();
});

test("the start button is unlocked when the connection drops during the start", async ({
    page,
}) => {
    await openLobbyAsHost(page, (ws) => ws.close());

    await page.getByRole("button", { name: "Lancer la partie" }).click();

    await expect(page.getByRole("button", { name: "Lancer la partie" })).toBeEnabled();
    await expect(page.getByRole("button", { name: "Lancement…" })).toHaveCount(0);
});

test("a reconnection after the loading does not send ready again", async ({ page }) => {
    await serveSound(page);
    const { received, sockets } = await openLobbyAsHost(page, startLoading);

    await page.getByRole("button", { name: "Lancer la partie" }).click();
    await expect.poll(() => readyMessages(received).length).toBe(1);

    const [first] = sockets;
    if (!first) throw new Error("no WebSocket connection");
    send(first, {
        type: "phase_changed",
        payload: {
            phase: "listening",
            round: { ...ROUND, startAt: Date.now() },
            deadline: null,
        },
    });
    await expect(page.getByText("Écoute bien.")).toBeVisible();

    await first.close();
    await expect.poll(() => sockets.length, { timeout: 10_000 }).toBe(2);
    const pingsAfterReconnection = () =>
        received.filter((message) => message.type === "ping").length;
    const pingsBefore = pingsAfterReconnection();
    await expect.poll(pingsAfterReconnection).toBeGreaterThan(pingsBefore);

    expect(readyMessages(received)).toHaveLength(1);
});
