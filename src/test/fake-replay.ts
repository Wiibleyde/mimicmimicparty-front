import type { ReplayTake } from "@/lib/ws/protocol";

export const replayTake = (
    playerId: string,
    roundIndex = 0,
    overrides: Partial<ReplayTake> = {},
): ReplayTake => ({
    roundId: `r${roundIndex + 1}`,
    roundIndex,
    soundId: "s1",
    soundUrl: "/sounds/s1/playback.mp3",
    playerId,
    score: 80,
    takeUrl: `/rooms/12345/rounds/r${roundIndex + 1}/takes/${playerId}.mp3`,
    ...overrides,
});
