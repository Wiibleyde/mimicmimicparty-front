import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, requestApi } from "./api-request";
import { fetchCurrentAccount } from "./auth";
import { listLabSounds } from "./lab";
import { fetchRoomPreview, RoomError } from "./rooms";

const badGateway = () => new Response("<html>Bad Gateway</html>", { status: 502, statusText: "" });

describe("API calls", () => {
    const fetchMock = vi.fn<typeof fetch>();

    beforeEach(() => {
        fetchMock.mockReset();
        vi.stubGlobal("fetch", fetchMock);
    });

    afterEach(() => vi.unstubAllGlobals());

    it("explains a reply that is not JSON instead of an empty message", async () => {
        fetchMock.mockImplementation(async () => badGateway());

        const error = await requestApi("/x").catch((e: unknown) => e);

        expect(error).toBeInstanceOf(ApiError);
        expect(error).toMatchObject({
            code: "HTTP_502",
            message: "Le serveur ne répond pas correctement, réessaie.",
        });
    });

    it("rejects with a RoomError, not a JSON parsing error, when the proxy answers HTML", async () => {
        fetchMock.mockImplementation(async () => badGateway());

        const error = await fetchRoomPreview("12345").catch((e: unknown) => e);

        expect(error).toBeInstanceOf(RoomError);
        expect(error).toMatchObject({ code: "HTTP_502" });
    });

    it("keeps the lab calls free of cookies", async () => {
        fetchMock.mockResolvedValue(new Response(JSON.stringify({ items: [], total: 0 })));

        await listLabSounds("key");

        expect(fetchMock.mock.calls[0][1]).toMatchObject({
            credentials: "omit",
            headers: { Authorization: "Bearer key" },
        });
    });

    it("treats a 401 on /auth/me as signed out", async () => {
        fetchMock.mockResolvedValue(
            new Response(JSON.stringify({ error: { code: "UNAUTHENTICATED", message: "x" } }), {
                status: 401,
            }),
        );

        expect(await fetchCurrentAccount()).toBeNull();
    });
});
