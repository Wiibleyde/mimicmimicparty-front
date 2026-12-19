import { describe, expect, it } from "vitest";
import type { RoomPlayer } from "@/lib/ws/protocol";
import { funnyVoteCandidates } from "./funny-vote";

const player = (id: string, connected = true): RoomPlayer => ({
    id,
    nickname: id,
    color: "chart-1",
    userId: null,
    avatarUrl: null,
    lobbyReady: false,
    connected,
});

describe("funnyVoteCandidates", () => {
    it("leaves out the player themselves and those who are gone", () => {
        const players = [player("me"), player("a"), player("b", false)];

        expect(funnyVoteCandidates(players, "me").map(({ id }) => id)).toEqual(["a"]);
    });
});
