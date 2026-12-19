import { describe, expect, it } from "vitest";
import type { RoomPlayer } from "@/lib/ws/protocol";
import type { RoomState } from "./room-state";
import { hostStartHint, waitingRoomPlayers } from "./waiting-room";

const player = (id: string, overrides: Partial<RoomPlayer> = {}): RoomPlayer => ({
    id,
    nickname: id,
    color: "chart-2",
    userId: null,
    avatarUrl: null,
    lobbyReady: false,
    connected: true,
    ...overrides,
});

const base = {
    roomState: null,
    selfId: "me",
    nickname: "Moi",
    color: "chart-3" as const,
    ready: false,
    isHost: false,
    hostId: "host-1",
};

describe("waitingRoomPlayers", () => {
    it("lists the room players with host and self sublines", () => {
        const roomState: RoomState = {
            hostId: "host-1",
            players: [player("host-1"), player("me"), player("other", { lobbyReady: true })],
        };
        const players = waitingRoomPlayers({ ...base, roomState, ready: true });
        expect(players.map((entry) => entry.isSelf)).toEqual([false, true, false]);
        expect(players.map((entry) => entry.badge?.label)).toEqual(["Hôte", "Prêt·e", "Prêt·e"]);
    });

    it("uses the local ready flag for self instead of the server one", () => {
        const roomState: RoomState = {
            hostId: "host-1",
            players: [player("host-1"), player("me")],
        };
        const [, self] = waitingRoomPlayers({ ...base, roomState, ready: false });
        expect(self?.badge?.label).toBe("Pas prêt·e");
    });

    it("shows only the host before the first room state when hosting", () => {
        const players = waitingRoomPlayers({ ...base, isHost: true });
        expect(players).toEqual([
            expect.objectContaining({ id: "me", nickname: "Moi", isSelf: true }),
        ]);
    });

    it("shows a placeholder host and self before the first room state when joining", () => {
        const players = waitingRoomPlayers({ ...base, ready: true });
        expect(players.map((entry) => [entry.id, entry.nickname, entry.badge?.label])).toEqual([
            ["host-1", "L'hôte", "Hôte"],
            ["me", "Moi", "Prêt·e"],
        ]);
    });

    it("falls back to a generic host id without session host", () => {
        const [host] = waitingRoomPlayers({ ...base, hostId: undefined });
        expect(host?.id).toBe("host");
    });
});

describe("hostStartHint", () => {
    it("explains that a second player is needed when alone", () => {
        expect(hostStartHint(0, [])).toContain("Il faut au moins 2 joueurs");
    });

    it("names the players that are not ready", () => {
        expect(hostStartHint(3, ["Bob"])).toBe("On attend Bob.");
        expect(hostStartHint(3, ["Bob", "Carol", "Dan"])).toBe("On attend Bob, Carol et Dan.");
    });

    it("announces everyone is ready", () => {
        expect(hostStartHint(1, [])).toBe("Tout le monde est prêt !");
        expect(hostStartHint(2, [])).toBe("Tout le monde est prêt !");
    });

    it("waits for the not ready players even when others are ready", () => {
        expect(hostStartHint(2, ["Bob"])).not.toContain("prêt !");
    });
});
