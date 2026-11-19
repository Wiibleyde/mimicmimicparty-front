import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TakeUploadError, uploadTake } from "./takes";

const upload = {
    code: "12345",
    roundId: "0b7e2429-9b5b-4844-83a1-ec353260dce0",
    sessionToken: "session",
    audio: { blob: new Blob(["take"]), mimeType: "audio/webm;codecs=opus" },
};

const json = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const busy = () => json(503, { error: { code: "SERVER_BUSY", message: "Serveur occupé" } });

describe("uploadTake", () => {
    const fetchMock = vi.fn<typeof fetch>();

    beforeEach(() => {
        vi.useFakeTimers();
        fetchMock.mockReset();
        vi.stubGlobal("fetch", fetchMock);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it("posts the raw audio with the session token and returns the MP3 path", async () => {
        fetchMock.mockResolvedValue(json(201, { url: "/rooms/12345/rounds/r/takes/p.mp3" }));

        await expect(uploadTake(upload)).resolves.toBe("/rooms/12345/rounds/r/takes/p.mp3");
        const [url, init] = fetchMock.mock.calls[0];
        expect(url).toBe(`http://localhost:3000/rooms/12345/rounds/${upload.roundId}/take`);
        expect(init?.method).toBe("POST");
        expect(init?.headers).toEqual({
            Authorization: "Bearer session",
            "Content-Type": "audio/webm;codecs=opus",
        });
        expect(init?.body).toBe(upload.audio.blob);
    });

    it("retries while the server is busy", async () => {
        fetchMock
            .mockResolvedValueOnce(busy())
            .mockResolvedValueOnce(busy())
            .mockResolvedValueOnce(json(201, { url: "/take.mp3" }));

        const result = uploadTake(upload);
        await vi.runAllTimersAsync();

        await expect(result).resolves.toBe("/take.mp3");
        expect(fetchMock).toHaveBeenCalledTimes(3);
    });

    it("gives up after two retries", async () => {
        fetchMock.mockImplementation(async () => busy());

        const result = uploadTake(upload).catch((error: unknown) => error);
        await vi.runAllTimersAsync();

        expect(await result).toMatchObject({ code: "SERVER_BUSY" });
        expect(fetchMock).toHaveBeenCalledTimes(3);
    });

    it("does not retry other refusals", async () => {
        fetchMock.mockResolvedValue(
            json(409, { error: { code: "INVALID_PHASE", message: "Trop tard" } }),
        );

        await expect(uploadTake(upload)).rejects.toMatchObject({ code: "INVALID_PHASE" });
        expect(fetchMock).toHaveBeenCalledOnce();
    });

    it("reports a network failure", async () => {
        fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

        await expect(uploadTake(upload)).rejects.toEqual(
            new TakeUploadError("NETWORK_ERROR", "Impossible de joindre le serveur."),
        );
    });
});
