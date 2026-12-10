import type { PublicPack } from "@/lib/api/packs";

export const publicPack = (id: string, overrides: Partial<PublicPack> = {}): PublicPack => ({
    id,
    name: id,
    accessType: "FREE",
    soundCount: 3,
    coverUrl: null,
    previewUrl: `/sounds/${id}/playback.mp3`,
    ...overrides,
});
