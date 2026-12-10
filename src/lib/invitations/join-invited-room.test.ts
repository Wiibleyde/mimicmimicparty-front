import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchRoomPreview, joinRoom, RoomError } from "@/lib/api/rooms";
import { joinInvitedRoom } from "./join-invited-room";

vi.mock("@/lib/api/rooms", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/lib/api/rooms")>()),
    fetchRoomPreview: vi.fn(),
    joinRoom: vi.fn(),
}));

const preview = (colors: string[]) => ({
    code: "123456",
    capacity: 8,
    hostNickname: "Léa",
    players: colors.map((color) => ({ nickname: color, color })),
});

describe("joinInvitedRoom", () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it("joins with the first free color", async () => {
        vi.mocked(fetchRoomPreview).mockResolvedValue(preview([]) as never);
        vi.mocked(joinRoom).mockResolvedValue({ code: "123456" } as never);

        const { color } = await joinInvitedRoom("123456", "Alice");

        expect(joinRoom).toHaveBeenCalledWith("123456", "Alice", color);
    });

    it("retries once with a fresh preview when the color was just taken", async () => {
        vi.mocked(fetchRoomPreview).mockResolvedValue(preview([]) as never);
        vi.mocked(joinRoom)
            .mockRejectedValueOnce(new RoomError("COLOR_TAKEN", "Couleur prise"))
            .mockResolvedValueOnce({ code: "123456" } as never);

        await joinInvitedRoom("123456", "Alice");

        expect(fetchRoomPreview).toHaveBeenCalledTimes(2);
        expect(joinRoom).toHaveBeenCalledTimes(2);
    });

    it("does not retry other errors", async () => {
        vi.mocked(fetchRoomPreview).mockResolvedValue(preview([]) as never);
        vi.mocked(joinRoom).mockRejectedValue(new RoomError("ROOM_FULL", "Pleine"));

        await expect(joinInvitedRoom("123456", "Alice")).rejects.toThrow("Pleine");
        expect(joinRoom).toHaveBeenCalledTimes(1);
    });
});
