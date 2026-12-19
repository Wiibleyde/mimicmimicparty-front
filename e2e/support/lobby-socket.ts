import { readFileSync } from "node:fs";
import type { Page, WebSocketRoute } from "@playwright/test";

const ROOM_CODE = "12345";
export const SOUND_URL = "/sounds/s1/playback.mp3";
export const SOUND_FILE = readFileSync(new URL("../../public/audio/original.mp3", import.meta.url));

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

export const ROUND = {
    id: "r1",
    index: 0,
    total: 3,
    soundId: "s1",
    soundUrl: SOUND_URL,
    rule: "echo",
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
};

export type ClientMessage = { type: string; payload?: Record<string, unknown> };

export function send(ws: WebSocketRoute, message: unknown) {
    ws.send(JSON.stringify(message));
}

export async function openLobbyAsHost(page: Page, onStart: (ws: WebSocketRoute) => void) {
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

export const readyMessages = (received: ClientMessage[]) =>
    received.filter((message) => message.type === "ready");

export const serveSound = (page: Page) =>
    page.route(`**${SOUND_URL}`, (route) =>
        route.fulfill({ status: 200, contentType: "audio/mpeg", body: SOUND_FILE }),
    );
