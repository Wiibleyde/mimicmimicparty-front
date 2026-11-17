import { expect, test, type WebSocketRoute } from "@playwright/test";

const ROOM_CODE = "12345";
const SESSION_KEY = `lobby-session:${ROOM_CODE}`;

const PLAYERS = [
    { id: "p1", nickname: "Alice", color: "chart-1", lobbyReady: false, connected: true },
];

type ClientMessage = { type: string; payload?: Record<string, unknown> };

const send = (ws: WebSocketRoute, message: unknown) => ws.send(JSON.stringify(message));

test.beforeEach(async ({ page }) => {
    await page.addInitScript(
        ({ key }) => {
            if (sessionStorage.getItem(key)) return;
            sessionStorage.setItem(
                key,
                JSON.stringify({
                    pseudo: "Alice",
                    color: "chart-1",
                    token: "token-1",
                    sessionToken: "session-1",
                    playerId: "p1",
                    hostId: "p1",
                }),
            );
        },
        { key: SESSION_KEY },
    );
});

test("a page reload reconnects with rejoin instead of the consumed token", async ({ page }) => {
    const connections: { url: string; messages: ClientMessage[] }[] = [];
    await page.routeWebSocket(/\/ws\?/, (ws) => {
        const connection = { url: ws.url(), messages: [] as ClientMessage[] };
        connections.push(connection);
        ws.onMessage((raw) => connection.messages.push(JSON.parse(String(raw)) as ClientMessage));
        send(ws, { type: "welcome", payload: { clientId: "p1" } });
        send(ws, { type: "players_updated", payload: { hostId: "p1", players: PLAYERS } });
    });

    await page.goto(`/lobby/${ROOM_CODE}`);
    await expect(page.getByText("Alice")).toBeVisible();
    expect(connections[0]?.url).toContain("?token=token-1");

    await page.reload();
    await expect(page.getByText("Alice")).toBeVisible();

    expect(connections).toHaveLength(2);
    expect(connections[1]?.url).toContain("?rejoin");
    expect(connections[1]?.messages[0]).toEqual({
        type: "rejoin",
        payload: { code: ROOM_CODE, sessionToken: "session-1" },
    });
});

test("an expired session clears the local session and sends the player home with a message", async ({
    page,
}) => {
    await page.routeWebSocket(/\/ws\?/, (ws) => {
        send(ws, { type: "welcome", payload: { clientId: "p1" } });
        send(ws, {
            type: "error",
            payload: { code: "INVALID_SESSION", message: "Session absente, invalide ou expirée" },
        });
        ws.close({ code: 1008 });
    });

    await page.goto(`/lobby/${ROOM_CODE}`);

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText("La partie n'est plus disponible")).toBeVisible();
    expect(await page.evaluate((key) => sessionStorage.getItem(key), SESSION_KEY)).toBeNull();
});
