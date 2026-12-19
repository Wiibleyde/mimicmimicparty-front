import type { GameModeId } from "@/lib/ws/protocol";
import { DEFAULT_ROUNDS } from "./rounds";

export type GameModeInfo = {
    id: GameModeId;
    label: string;
    description: string;
    meta: string;
    playable: boolean;
    minPlayers: number | null;
    /** Le mode fixe lui-même le nombre de manches (une par joueur) : le sélecteur est masqué. */
    fixedRounds: boolean;
};

export const DEFAULT_GAME_MODE: GameModeId = "classic";

/** `playable` suit `gameModes` du back : un mode non jouable y est refusé (`MODE_UNAVAILABLE`). */
const GAME_MODE_DETAILS: Record<GameModeId, Omit<GameModeInfo, "id">> = {
    classic: {
        label: "Classique",
        description:
            "Tout le monde imite le même son. La meilleure imitation marque le plus de points.",
        meta: "2 à 8 joueurs",
        playable: true,
        minPlayers: null,
        fixedRounds: false,
    },
    telephone: {
        label: "Téléphone sans fil",
        description:
            "Chacun imite ce que le joueur précédent a fait. À la fin, on réécoute la dérive.",
        meta: "3 à 8 joueurs",
        playable: true,
        minPlayers: 3,
        fixedRounds: false,
    },
    mystery: {
        label: "Son mystère",
        description: "Un joueur imite un son secret, les autres devinent lequel.",
        meta: "3 à 8 joueurs",
        playable: true,
        minPlayers: 3,
        fixedRounds: true,
    },
    public_vote: {
        label: "Vote du public",
        description: "Pour les streams : les spectateurs votent pour la meilleure imitation.",
        meta: "2 à 8 joueurs",
        playable: true,
        minPlayers: 2,
        fixedRounds: false,
    },
};

/** Aligné sur `rounds` des modes jouables du back (`src/game/modes/`). */
const MODE_DEFAULT_ROUNDS: Partial<Record<GameModeId, number>> = { telephone: 2 };

export const modeDefaultRounds = (mode: GameModeId): number =>
    MODE_DEFAULT_ROUNDS[mode] ?? DEFAULT_ROUNDS;

export const gameModeInfo = (id: GameModeId): GameModeInfo => ({ id, ...GAME_MODE_DETAILS[id] });

export const GAME_MODES: GameModeInfo[] = (Object.keys(GAME_MODE_DETAILS) as GameModeId[]).map(
    gameModeInfo,
);

export function modeStartBlocker(mode: GameModeId, playerCount: number): string | null {
    const { label, minPlayers } = GAME_MODE_DETAILS[mode];
    return minPlayers !== null && playerCount < minPlayers
        ? `Il faut au moins ${minPlayers} joueurs pour le mode ${label}.`
        : null;
}
