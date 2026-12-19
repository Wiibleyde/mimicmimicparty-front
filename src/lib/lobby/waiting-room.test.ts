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
    voiceMuted: false,
    cameraOn: false,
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
        expect(players.map((entry) => entry.subline)).toEqual(["Hôte", "Toi", ""]);
        expect(players.map((entry) => entry.badge?.label)).toEqual(["Hôte", "Prêt·e", "Prêt·e"]);
    });

    it("uses the local ready flag for self instead of the server one", () => {
        const roomState: RoomState = {
            hostId: "host-1",
            players: [player("host-1"), player("me")],
        };
        const [, self] = waitingRoomPlayers({ ...base, roomState, ready: false });
        expect(self?.badge?.label).toBe("Toi");
    });

    it("shows only the host before the first room state when hosting", () => {
        const players = waitingRoomPlayers({ ...base, isHost: true });
        expect(players).toEqual([
            expect.objectContaining({ id: "me", nickname: "Moi", subline: "Toi · hôte" }),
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
        expect(hostStartHint(0, [])).toContain("il faut au moins 2 joueurs");
    });

    it("names the players that are not ready with agreement", () => {
        expect(hostStartHint(3, ["Bob"])).toBe(
            "Impossible de lancer : Bob n'est pas encore prêt·e.",
        );
        expect(hostStartHint(3, ["Bob", "Carol", "Dan"])).toBe(
            "Impossible de lancer : Bob, Carol et Dan ne sont pas encore prêt·es.",
        );
    });

    it("announces everyone is ready", () => {
        expect(hostStartHint(1, [])).toBe("1 autre joueur dans la salle, tout le monde est prêt.");
        expect(hostStartHint(2, [])).toBe(
            "2 autres joueurs dans la salle, tout le monde est prêt.",
        );
    });
});
