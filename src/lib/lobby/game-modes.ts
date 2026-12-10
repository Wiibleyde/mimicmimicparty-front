import type { GameModeId } from "@/lib/ws/protocol";

export type GameModeInfo = {
    id: GameModeId;
    label: string;
    description: string;
    meta: string;
    playable: boolean;
};

/** `playable` suit `playableModes` du back : un mode non jouable y est refusé (`MODE_UNAVAILABLE`). */
export const GAME_MODES: GameModeInfo[] = [
    {
        id: "classic",
        label: "Classique",
        description: "Une roue avant chaque manche : des points, un multiplicateur ou un sabotage.",
        meta: "2 à 8 joueurs",
        playable: true,
    },
    {
        id: "mystery",
        label: "Son mystère",
        description: "Un joueur imite un son secret, les autres devinent lequel c'était.",
        meta: "2 à 8 joueurs",
        playable: false,
    },
    {
        id: "telephone",
        label: "Téléphone arabe",
        description:
            "Chacun imite l'imitation du précédent, puis on compare la chaîne à l'original.",
        meta: "2 à 8 joueurs",
        playable: false,
    },
    {
        id: "public_vote",
        label: "Vote du public",
        description: "Le public d'un stream vote pour la meilleure imitation.",
        meta: "Pour les streams",
        playable: false,
    },
];

export const gameModeInfo = (id: GameModeId): GameModeInfo =>
    GAME_MODES.find((mode) => mode.id === id) ?? (GAME_MODES[0] as GameModeInfo);
