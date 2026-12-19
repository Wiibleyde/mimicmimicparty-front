import { describe, expect, it } from "vitest";
import { EMPTY_STANDINGS } from "@/lib/lobby/score-board";
import type { PhaseRound, RoomPlayer } from "@/lib/ws/protocol";
import { toScorePlayers } from "./lobby-score-players";

const players: RoomPlayer[] = [
    {
        id: "a",
        nickname: "Alice",
        color: "chart-1",
        userId: null,
        avatarUrl: null,
        lobbyReady: false,
        connected: true,
        voiceMuted: false,
        cameraOn: false,
    },
    {
        id: "b",
        nickname: "Bob",
        color: "chart-3",
        userId: null,
        avatarUrl: null,
        lobbyReady: false,
        connected: true,
        voiceMuted: false,
        cameraOn: false,
    },
    {
        id: "c",
        nickname: "Chloé",
        color: "chart-2",
        userId: null,
        avatarUrl: null,
        lobbyReady: false,
        connected: true,
        voiceMuted: false,
        cameraOn: false,
    },
];

const round = (overrides: Partial<PhaseRound> = {}): PhaseRound => ({
    id: "r1",
    index: 0,
    total: 3,
    rule: "echo",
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
    ...overrides,
});

const fallbackSelf = { name: "Toi", color: "bg-main" };

describe("toScorePlayers", () => {
    it("ne rend pas sélectionnable le joueur actuellement affiché, même révélé", () => {
        const result = toScorePlayers({
            roomState: { hostId: "a", players },
            standings: EMPTY_STANDINGS,
            round: round({
                revealOrder: ["a", "b"],
                revealedPlayerId: "b",
                scores: { a: 10, b: 20 },
            }),
            selfId: "a",
            showRoundResults: true,
            revealNavigable: true,
            fallbackSelf,
        });

        expect(result.find((player) => player.playerId === "b")?.selectable).toBe(false);
        expect(result.find((player) => player.playerId === "a")?.selectable).toBe(true);
    });

    it("ne rend pas sélectionnable un joueur pas encore révélé", () => {
        const result = toScorePlayers({
            roomState: { hostId: "a", players },
            standings: EMPTY_STANDINGS,
            round: round({
                revealOrder: ["a", "b"],
                revealedPlayerId: "b",
                scores: { a: 10, b: 20 },
            }),
            selfId: "a",
            showRoundResults: true,
            revealNavigable: true,
            fallbackSelf,
        });

        expect(result.find((player) => player.playerId === "c")?.selectable).toBe(false);
    });

    it("rend sélectionnable le prochain joueur révélable même sans score visible", () => {
        const result = toScorePlayers({
            roomState: { hostId: "a", players },
            standings: EMPTY_STANDINGS,
            round: round({
                revealOrder: ["a", "b", "c"],
                revealedPlayerId: "b",
                scores: { a: 10, b: 20 },
            }),
            selfId: "a",
            showRoundResults: true,
            revealNavigable: true,
            fallbackSelf,
        });

        expect(result.find((player) => player.playerId === "c")?.selectable).toBe(true);
    });

    it("ne rend rien sélectionnable quand revealNavigable est faux", () => {
        const result = toScorePlayers({
            roomState: { hostId: "a", players },
            standings: EMPTY_STANDINGS,
            round: round({
                revealOrder: ["a", "b"],
                revealedPlayerId: "b",
                scores: { a: 10, b: 20 },
            }),
            selfId: "a",
            showRoundResults: true,
            revealNavigable: false,
            fallbackSelf,
        });

        expect(result.every((player) => !player.selectable)).toBe(true);
    });

    it("met le focus sur le joueur actuellement révélé", () => {
        const result = toScorePlayers({
            roomState: { hostId: "a", players },
            standings: EMPTY_STANDINGS,
            round: round({
                revealOrder: ["a", "b"],
                revealedPlayerId: "b",
                scores: { a: 10, b: 20 },
            }),
            selfId: "a",
            showRoundResults: true,
            revealNavigable: true,
            fallbackSelf,
        });

        expect(result.find((player) => player.playerId === "b")?.focused).toBe(true);
        expect(result.find((player) => player.playerId === "a")?.focused).toBe(false);
    });
});
