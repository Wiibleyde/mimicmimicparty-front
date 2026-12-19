import { expect, type Page, type Request, test, type WebSocketRoute } from "@playwright/test";

const ROOM_CODE = "12345";
const ROUND_ID = "0b7e2429-9b5b-4844-83a1-ec353260dce0";
const TAKE_PATH = `/rooms/${ROOM_CODE}/rounds/${ROUND_ID}/take`;

type Imitation = { roundId: string; features: { durationMs: number } };

async function openImitating(
    page: Page,
    takeSeconds: number,
    onTake: (request: Request) => Promise<void>,
) {
    const events: string[] = [];
    let imitation: Imitation | null = null;
    let deadline = 0;
    let submittedAt = 0;
    await page.route(`**${TAKE_PATH}`, async (route) => {
        events.push("upload-start");
        await onTake(route.request());
        events.push("upload-end");
        await route.fulfill({
            status: 201,
            contentType: "application/json",
            body: JSON.stringify({ url: `/rooms/${ROOM_CODE}/rounds/${ROUND_ID}/takes/p1.mp3` }),
        });
    });
    await page.routeWebSocket(/\/ws\?(token=|rejoin)/, (ws: WebSocketRoute) => {
        ws.onMessage((raw) => {
            const message = JSON.parse(String(raw));
            if (message.type !== "imitation_submitted") return;
            events.push("imitation_submitted");
            imitation = message.payload;
            submittedAt = Date.now();
        });
        deadline = Date.now() + takeSeconds * 1000;
        ws.send(JSON.stringify({ type: "welcome", payload: { clientId: "p1" } }));
        ws.send(
            JSON.stringify({
                type: "players_updated",
                payload: {
                    hostId: "p1",
                    players: [
                        {
                            id: "p1",
                            nickname: "Alice",
                            color: "chart-1",
                            lobbyReady: true,
                            connected: true,
                            voiceMuted: false,
                            cameraOn: false,
                        },
                    ],
                },
            }),
        );
        ws.send(
            JSON.stringify({
                type: "phase_changed",
                payload: {
                    phase: "imitating",
                    deadline,
                    round: {
                        id: ROUND_ID,
                        index: 0,
                        total: 1,
                        soundId: "s1",
                        soundUrl: "/sounds/s1/playback.mp3",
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
                    },
                },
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
    await page.getByRole("button", { name: "Commencer la prise" }).click();
    return {
        events,
        imitation: () => imitation as Imitation | null,
        submittedAfterDeadlineMs: () => submittedAt - deadline,
    };
}

test("the take audio is uploaded before the features are sent", async ({ page }) => {
    const uploads: { authorization: string | null; contentType: string | null; bytes: number }[] =
        [];
    const { events, imitation } = await openImitating(page, 10, async (request) => {
        uploads.push({
            authorization: await request.headerValue("authorization"),
            contentType: await request.headerValue("content-type"),
            bytes: request.postDataBuffer()?.length ?? 0,
        });
        await new Promise((resolve) => setTimeout(resolve, 500));
    });
    await expect(page.getByRole("button", { name: "Arrêter la prise" })).toBeVisible();
    await page.waitForTimeout(1500);
    await page.getByRole("button", { name: "Arrêter la prise" }).click();

    await expect.poll(() => imitation()?.roundId, { timeout: 10_000 }).toBe(ROUND_ID);
    expect(events).toEqual(["upload-start", "upload-end", "imitation_submitted"]);
    expect(uploads).toEqual([
        {
            authorization: "Bearer session-1",
            contentType: expect.stringMatching(/^audio\/webm/),
            bytes: expect.any(Number),
        },
    ]);
    expect(uploads[0].bytes).toBeGreaterThan(1000);
});

test("the features beat the grace delay even if the upload hangs", async ({ page }) => {
    const { events, imitation, submittedAfterDeadlineMs } = await openImitating(
        page,
        5,
        () => new Promise(() => {}),
    );

    await expect.poll(() => imitation()?.roundId, { timeout: 10_000 }).toBe(ROUND_ID);
    expect(events).toEqual(["upload-start", "imitation_submitted"]);
    expect(submittedAfterDeadlineMs()).toBeLessThan(1500);
});
