import type { ChainLink } from "@/lib/ws/protocol";

export const chainLink = (playerId: string, overrides: Partial<ChainLink> = {}): ChainLink => ({
    playerId,
    sourcePlayerId: null,
    status: "waiting",
    takeUrl: null,
    originalScore: null,
    previousScore: null,
    ...overrides,
});
