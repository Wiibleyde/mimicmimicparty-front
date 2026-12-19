import type { PersonalPack, SharedPack } from "@/lib/api/personal-packs";

export const personalPack = (overrides: Partial<PersonalPack> = {}): PersonalPack => ({
    id: "mine",
    name: "Mes rires",
    visibility: "PRIVATE",
    shareCode: null,
    soundIds: [],
    activeSoundCount: 0,
    previewUrl: null,
    ...overrides,
});

export const sharedPack = (overrides: Partial<SharedPack> = {}): SharedPack => ({
    id: "shared",
    name: "Klaxons",
    owner: { id: "2", pseudo: "Bob" },
    soundCount: 4,
    previewUrl: "/sounds/k/playback.mp3",
    ...overrides,
});
