import { readFileSync } from "node:fs";
import { expect, type Page, test, type WebSocketRoute } from "@playwright/test";

const ROOM_CODE = "12345";
const SOUND_URL = "/sounds/s1/playback.mp3";
const TAKE_URL = `/rooms/${ROOM_CODE}/rounds/r2/takes/p2.mp3`;
const AUDIO_FILE = readFileSync(new URL("../public/audio/original.mp3", import.meta.url));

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
    {
        id: "p3",
        nickname: "Chloé",
        color: "chart-4",
        lobbyReady: true,
        connected: true,
        voiceMuted: false,
        cameraOn: false,
    },
];

const round = (id: string, index: number, overrides: Record<string, unknown> = {}) => ({
    id,
    index,
    total: 3,
    soundId: "s1",
    soundUrl: SOUND_URL,
    startAt: null,
    skippedIds: [],
    revealOrder: [],
    revealedPlayerId: null,
    takeUrl: null,
    revealedScore: null,
    revealedTotal: null,
    scores: {},
    mode: "classic",
    chain: null,
    mystery: null,
    vote: null,
    ...overrides,
});

function send(ws: WebSocketRoute, message: unknown) {
    ws.send(JSON.stringify(message));
}

function phase(ws: WebSocketRoute, name: string, payloadRound: unknown) {
    send(ws, {
        type: "phase_changed",
        payload: { phase: name, round: payloadRound, deadline: Date.now() + 8_000 },
    });
}

async function openRevealAsHost(page: Page, received: unknown[] = []) {
    let socket: WebSocketRoute | undefined;
    await page.route(`**${SOUND_URL}`, (route) =>
        route.fulfill({ status: 200, contentType: "audio/mpeg", body: AUDIO_FILE }),
    );
    await page.route(`**${TAKE_URL}`, (route) =>
        route.fulfill({ status: 200, contentType: "audio/mpeg", body: AUDIO_FILE }),
    );
    await page.routeWebSocket(/\/ws\?(token=|rejoin)/, (ws) => {
        socket = ws;
        ws.onMessage((raw) => received.push(JSON.parse(String(raw))));
        send(ws, { type: "welcome", payload: { clientId: "p1" } });
        send(ws, {
            type: "players_updated",
            payload: { hostId: "p1", players: PLAYERS },
        });
        phase(ws, "results", round("r1", 0, { scores: { p1: 100, p2: 50 } }));
        send(ws, {
            type: "leaderboard",
            payload: {
                entries: [
                    { playerId: "p1", total: 100, bestRound: 100, rank: 1 },
                    { playerId: "p2", total: 50, bestRound: 50, rank: 2 },
                ],
            },
        });
        phase(
            ws,
            "reveal",
            round("r2", 1, {
                revealOrder: ["p2", "p1"],
                revealedPlayerId: "p2",
                takeUrl: TAKE_URL,
                revealedScore: { total: 82, pitch: 88, rhythm: 67 },
                revealedTotal: 82,
                scores: { p2: 82 },
            }),
        );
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
    await expect(page.getByText("Prise de Bob")).toBeVisible();
    if (!socket) throw new Error("WebSocket not opened");
    return socket;
}

test("the reveal shows the take score and updates the score panel", async ({ page }) => {
    await openRevealAsHost(page);

    await expect(page.getByText("82", { exact: true })).toBeVisible();
    await expect(page.getByRole("progressbar", { name: "Mélodie" })).toHaveAttribute(
        "aria-valuenow",
        "88",
    );
    await expect(page.getByRole("progressbar", { name: "Rythme" })).toHaveAttribute(
        "aria-valuenow",
        "67",
    );
    await expect(page.getByRole("button", { name: "Bob", exact: true })).toBeEnabled();
    await expect(page.getByText(/^Alice dans \d+ s$/)).toBeVisible();
    await expect(page.getByText("132 pts")).toBeVisible();
    await expect(page.getByText("+82")).toBeVisible();
    await expect(page.getByText("À venir")).toBeVisible();
});

test("the own reveal without audio shows the score only", async ({ page }) => {
    const ws = await openRevealAsHost(page);

    phase(
        ws,
        "reveal",
        round("r2", 1, {
            revealOrder: ["p2", "p1"],
            revealedPlayerId: "p1",
            revealedScore: { total: 40, pitch: null, rhythm: 40 },
            revealedTotal: 40,
            scores: { p2: 82, p1: 40 },
        }),
    );

    await expect(page.getByText("Ta prise", { exact: true })).toBeVisible();
    await expect(page.getByRole("progressbar", { name: "Mélodie" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Ta prise", exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /coup de cœur/i })).toHaveCount(0);
    await expect(page.getByText(/^Résultats dans \d+ s$/)).toBeVisible();
});

test("the round results do not count the round twice", async ({ page }) => {
    const ws = await openRevealAsHost(page);
    await expect(page.getByText("Pas de prise")).toBeVisible();

    phase(
        ws,
        "results",
        round("r2", 1, {
            revealOrder: ["p2", "p1"],
            scores: { p1: 40, p2: 82, p3: 0 },
        }),
    );
    send(ws, {
        type: "leaderboard",
        payload: {
            entries: [
                { playerId: "p1", total: 140, bestRound: 100, rank: 1 },
                { playerId: "p2", total: 132, bestRound: 82, rank: 2 },
                { playerId: "p3", total: 0, bestRound: 0, rank: 3 },
            ],
        },
    });

    await expect(page.getByText("140 pts")).toBeVisible();
    await expect(page.getByText("132 pts")).toBeVisible();
    await expect(page.getByText("+40")).toBeVisible();
    await expect(page.getByText("Pas de prise")).toBeVisible();
    await expect(page.getByText("+0")).toHaveCount(0);
});

test("the take starts playing automatically and stops when a new reveal begins", async ({
    page,
}) => {
    // Le tsconfig des e2e n'a pas la lib DOM : le script tourne dans la page, en chaîne de caractères.
    await page.addInitScript(`
        (() => {
            window.__playCalls = [];
            window.__pauseCalls = [];
            const originalPlay = HTMLMediaElement.prototype.play;
            HTMLMediaElement.prototype.play = function (...args) {
                window.__playCalls.push(this.src);
                return originalPlay.apply(this, args);
            };
            const originalPause = HTMLMediaElement.prototype.pause;
            HTMLMediaElement.prototype.pause = function (...args) {
                window.__pauseCalls.push(this.src);
                return originalPause.apply(this, args);
            };
        })();
    `);
    const ws = await openRevealAsHost(page);

    await expect
        .poll(() => page.evaluate<string[]>("window.__playCalls || []"))
        .toEqual(expect.arrayContaining([expect.stringContaining(TAKE_URL)]));

    phase(ws, "results", round("r2", 1, { revealOrder: ["p2", "p1"], scores: { p2: 82 } }));

    await expect
        .poll(() => page.evaluate<string[]>("window.__pauseCalls || []"))
        .toEqual(expect.arrayContaining([expect.stringContaining(TAKE_URL)]));
});

test("a player picks a favorite take and sees the favorite of the round", async ({ page }) => {
    const received: unknown[] = [];
    const ws = await openRevealAsHost(page, received);
    const vote = { type: "favorite", payload: { roundId: "r2", playerId: "p2" } };

    const favorite = page.getByRole("button", { name: "Coup de cœur" });

    await favorite.click();
    await expect(favorite).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => received).toContainEqual(vote);

    send(ws, {
        type: "error",
        payload: {
            code: "INVALID_FAVORITE",
            message: "Le vote n'est ouvert que pendant le reveal",
        },
    });
    await expect(favorite).toHaveAttribute("aria-pressed", "false");
    await favorite.click();
    await expect(favorite).toHaveAttribute("aria-pressed", "true");

    phase(ws, "results", round("r2", 1, { revealOrder: ["p2", "p1"], scores: { p2: 82 } }));
    send(ws, {
        type: "favorites",
        payload: { roundId: "r2", votes: { p2: 1 }, totals: { p2: 1 } },
    });

    await expect(page.getByText("Coup de cœur de la manche : Bob (1 vote)")).toBeVisible();
});

test("the round results show no favorite line when nobody voted", async ({ page }) => {
    const ws = await openRevealAsHost(page);

    phase(ws, "results", round("r2", 1, { revealOrder: ["p2", "p1"], scores: { p2: 82 } }));
    send(ws, {
        type: "favorites",
        payload: { roundId: "r2", votes: {}, totals: {} },
    });

    await expect(page.getByText("Prochaine étape dans un instant…")).toBeVisible();
    await expect(page.getByText(/Coup de cœur/)).toHaveCount(0);
});
