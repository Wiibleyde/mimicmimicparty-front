import { describe, expect, it } from "vitest";
import type { RoomPlayer } from "@/lib/ws/protocol";
import { detectHostChange } from "./host-change";
import type { RoomState } from "./room-state";

const player = (id: string, overrides: Partial<RoomPlayer> = {}): RoomPlayer => ({
    id,
    nickname: id.toUpperCase(),
    color: "chart-1",
    userId: null,
    avatarUrl: null,
    lobbyReady: false,
    connected: true,
    voiceMuted: false,
    cameraOn: false,
    ...overrides,
});

const room = (hostId: string, ...players: RoomPlayer[]): RoomState => ({ hostId, players });

describe("detectHostChange", () => {
    it("returns null while the host stays the same or a state is missing", () => {
        const state = room("a", player("a"), player("b"));
        expect(detectHostChange(state, state)).toBeNull();
        expect(detectHostChange(null, state)).toBeNull();
        expect(detectHostChange(state, null)).toBeNull();
    });

    it("describes the handover to the new host", () => {
        const previous = room("a", player("a"), player("b", { color: "chart-3" }));
        const next = room("b", player("b", { color: "chart-3" }));
        expect(detectHostChange(previous, next)).toEqual({
            previousHostNickname: "A",
            newHostNickname: "B",
            newHostColor: "chart-3",
        });
    });

    it("returns null when a host cannot be found in its players", () => {
        const previous = room("a", player("b"));
        const next = room("b", player("b"));
        expect(detectHostChange(previous, next)).toBeNull();
    });
});
