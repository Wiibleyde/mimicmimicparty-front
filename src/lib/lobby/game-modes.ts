import type { GameModeId } from "@/lib/ws/protocol";

export type GameModeInfo = {
    id: GameModeId;
    label: string;
    description: string;
    meta: string;
    playable: boolean;
};

/** `playable` suit `playableModes` du back : un mode non jouable y est refusé (`MODE_UNAVAILABLE`). */
const GAME_MODE_DETAILS: Record<GameModeId, Omit<GameModeInfo, "id">> = {
    classic: {
        label: "Classique",
        description: "Une roue avant chaque manche : des points, un multiplicateur ou un sabotage.",
        meta: "2 à 8 joueurs",
        playable: true,
    },
    mystery: {
        label: "Son mystère",
        description: "Un joueur imite un son secret, les autres devinent lequel c'était.",
        meta: "2 à 8 joueurs",
        playable: false,
    },
    telephone: {
        label: "Téléphone arabe",
        description:
            "Chacun imite l'imitation du précédent, puis on compare la chaîne à l'original.",
        meta: "3 à 8 joueurs",
        playable: false,
    },
    public_vote: {
        label: "Vote du public",
        description: "Le public d'un stream vote pour la meilleure imitation.",
        meta: "Pour les streams",
        playable: false,
    },
};

export const gameModeInfo = (id: GameModeId): GameModeInfo => ({ id, ...GAME_MODE_DETAILS[id] });

export const GAME_MODES: GameModeInfo[] = (Object.keys(GAME_MODE_DETAILS) as GameModeId[]).map(
    gameModeInfo,
);
