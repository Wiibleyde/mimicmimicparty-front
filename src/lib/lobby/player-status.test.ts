import { describe, expect, it } from "vitest";
import type { RoomPlayer } from "@/lib/ws/protocol";
import { blockingPlayerNames, getPlayerBadge, playerConnectionToastTitle } from "./player-status";

const player = (overrides: Partial<RoomPlayer>): RoomPlayer => ({
    id: "p",
    nickname: "Bob",
    color: "chart-1",
    userId: null,
    avatarUrl: null,
    lobbyReady: false,
    connected: true,
    voiceMuted: false,
    cameraOn: false,
    ...overrides,
});

describe("getPlayerBadge", () => {
    const base = { connected: true, isHost: false, isSelf: false, isReady: false };

    it("shows Déconnecté·e before the host and ready badges", () => {
        expect(getPlayerBadge({ ...base, connected: false, isHost: true }).label).toBe(
            "Déconnecté·e",
        );
        expect(getPlayerBadge({ ...base, connected: false, isReady: true }).label).toBe(
            "Déconnecté·e",
        );
    });

    it("shows the host badge", () => {
        expect(getPlayerBadge({ ...base, isHost: true, isSelf: true }).label).toBe("Hôte");
    });

    it("shows Toi until the local player is ready", () => {
        expect(getPlayerBadge({ ...base, isSelf: true }).label).toBe("Toi");
        expect(getPlayerBadge({ ...base, isSelf: true, isReady: true }).label).toBe("Prêt·e");
    });

    it("shows the ready state of the other players", () => {
        expect(getPlayerBadge(base).label).toBe("Pas encore prêt·e");
        expect(getPlayerBadge({ ...base, isReady: true }).label).toBe("Prêt·e");
    });
});

describe("blockingPlayerNames", () => {
    it("names players who are not ready or disconnected, host excluded", () => {
        const players = [
            player({ id: "host", nickname: "Host", lobbyReady: false }),
            player({ id: "a", nickname: "Alice", lobbyReady: true }),
            player({ id: "b", nickname: "Bob", lobbyReady: false }),
            player({ id: "c", nickname: "Carol", lobbyReady: true, connected: false }),
        ];
        expect(blockingPlayerNames(players, "host")).toEqual(["Bob", "Carol"]);
    });
});

describe("playerConnectionToastTitle", () => {
    const players = [player({ id: "a", nickname: "Alice" }), player({ id: "me", nickname: "Moi" })];

    it("names the player who lost the connection or came back", () => {
        expect(playerConnectionToastTitle("player_disconnected", "a", players, "me")).toBe(
            "Alice a perdu la connexion",
        );
        expect(playerConnectionToastTitle("player_reconnected", "a", players, "me")).toBe(
            "Alice est de retour",
        );
    });

    it("stays silent for the local player", () => {
        expect(playerConnectionToastTitle("player_disconnected", "me", players, "me")).toBeNull();
    });

    it("stays silent for an unknown player", () => {
        expect(playerConnectionToastTitle("player_reconnected", "ghost", players, "me")).toBeNull();
    });
});
