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
        description: "Une roue avant chaque manche : des points, un multiplicateur ou un sabotage.",
        meta: "2 à 8 joueurs",
        playable: true,
        minPlayers: null,
        fixedRounds: false,
    },
    telephone: {
        label: "Téléphone arabe",
        description:
            "Chacun imite l'imitation du joueur précédent, puis on compare la chaîne au son original.",
        meta: "3 à 8 joueurs",
        playable: true,
        minPlayers: 3,
        fixedRounds: false,
    },
    mystery: {
        label: "Son mystère",
        description: "Un joueur imite un son secret, les autres devinent lequel c'était.",
        meta: "3 à 8 joueurs, une manche par joueur",
        playable: true,
        minPlayers: 3,
        fixedRounds: true,
    },
    public_vote: {
        label: "Vote du public",
        description: "Le public d'un stream vote pour la meilleure imitation.",
        meta: "2 à 8 joueurs, pour les streams",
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
        ? `Impossible de lancer : il faut au moins ${minPlayers} joueurs pour le mode ${label}.`
        : null;
}
