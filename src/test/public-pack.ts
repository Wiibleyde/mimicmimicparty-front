import type { LobbyPack } from "@/lib/lobby/pack-selection";

export const publicPack = (id: string, overrides: Partial<LobbyPack> = {}): LobbyPack => ({
    id,
    name: id,
    accessType: "FREE",
    soundCount: 3,
    coverUrl: null,
    previewUrl: `/sounds/${id}/playback.mp3`,
    ...overrides,
});
