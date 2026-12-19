import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, type Page, test } from "@playwright/test";

const ROOM_CODE = "12345";
const SOUND_ID = "0b7e2429-9b5b-4844-83a1-ec353260dce0";
const SOUND_URL = `/sounds/${SOUND_ID}/playback.mp3`;

function toneWav(sampleRate: number, seconds: number, frequencyAt: (t: number) => number) {
    const length = sampleRate * seconds;
    const wav = Buffer.alloc(44 + length * 2);
    wav.write("RIFF", 0);
    wav.writeUInt32LE(36 + length * 2, 4);
    wav.write("WAVE", 8);
    wav.write("fmt ", 12);
    wav.writeUInt32LE(16, 16);
    wav.writeUInt16LE(1, 20);
    wav.writeUInt16LE(1, 22);
    wav.writeUInt32LE(sampleRate, 24);
    wav.writeUInt32LE(sampleRate * 2, 28);
    wav.writeUInt16LE(2, 32);
    wav.writeUInt16LE(16, 34);
    wav.write("data", 36);
    wav.writeUInt32LE(length * 2, 40);
    let phase = 0;
    for (let i = 0; i < length; i++) {
        phase += (2 * Math.PI * frequencyAt(i / sampleRate)) / sampleRate;
        wav.writeInt16LE(Math.round(0.5 * Math.sin(phase) * 32767), 44 + i * 2);
    }
    return wav;
}

// Le faux micro de Chromium « chante » ce fichier en boucle à la place du bip par défaut.
const VOICE_FILE = join(tmpdir(), "mimic-pitch-curve-voice.wav");
writeFileSync(
    VOICE_FILE,
    toneWav(48_000, 4, () => 165),
);
test.use({
    launchOptions: {
        args: [
            "--use-fake-device-for-media-stream",
            "--use-fake-ui-for-media-stream",
            `--use-file-for-fake-audio-capture=${VOICE_FILE}`,
        ],
    },
});

// Le tsconfig des e2e n'a pas la lib DOM : le comptage tourne dans la page.
const paintedPixels = (page: Page, [r, g, b]: [number, number, number]) =>
    page.evaluate<number>(`(() => {
        const canvas = document.querySelector('canvas[role="img"]');
        const data = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
        let count = 0;
        for (let i = 0; i < data.length; i += 4) {
            if (data[i] === ${r} && data[i + 1] === ${g} && data[i + 2] === ${b}) count++;
        }
        return count;
    })()`);

test("the take screen draws the round sound's pitch under the live voice curve", async ({
    page,
}) => {
    await page.route(`**${SOUND_URL}`, (route) =>
        route.fulfill({
            status: 200,
            contentType: "audio/wav",
            body: toneWav(16_000, 2, (t) => (t < 1 ? 220 : 330)),
        }),
    );
    await page.route("**/rounds/*/take", (route) =>
        route.fulfill({ status: 201, json: { url: "/take.mp3" } }),
    );
    await page.routeWebSocket(/\/ws\?/, (ws) => {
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
                    deadline: Date.now() + 10_000,
                    round: {
                        id: "r1",
                        index: 0,
                        total: 1,
                        soundId: SOUND_ID,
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
    await expect(page.getByText("Son à imiter")).toBeVisible();
    await expect.poll(() => paintedPixels(page, [46, 196, 241])).toBeGreaterThan(100);

    await page.getByRole("button", { name: "Commencer la prise" }).click();
    await expect(page.getByRole("button", { name: "Arrêter la prise" })).toBeVisible();
    await expect.poll(() => paintedPixels(page, [255, 61, 127])).toBeGreaterThan(100);
    expect(await paintedPixels(page, [46, 196, 241])).toBeGreaterThan(100);
});
