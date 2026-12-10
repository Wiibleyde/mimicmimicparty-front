import type { GameModeId } from "@/lib/ws/protocol";
import { DEFAULT_ROUNDS } from "./rounds";

export type GameModeInfo = {
    id: GameModeId;
    label: string;
    description: string;
    meta: string;
    playable: boolean;
};

export const DEFAULT_GAME_MODE: GameModeId = "classic";

const TELEPHONE_MIN_PLAYERS = 3;
const TELEPHONE_TOO_FEW_PLAYERS_HINT = `Impossible de lancer : il faut au moins ${TELEPHONE_MIN_PLAYERS} joueurs pour le Téléphone arabe.`;

/** `playable` suit `gameModes` du back : un mode non jouable y est refusé (`MODE_UNAVAILABLE`). */
const GAME_MODE_DETAILS: Record<GameModeId, Omit<GameModeInfo, "id">> = {
    classic: {
        label: "Classique",
        description: "Une roue avant chaque manche : des points, un multiplicateur ou un sabotage.",
        meta: "2 à 8 joueurs",
        playable: true,
    },
    telephone: {
        label: "Téléphone arabe",
        description:
            "Chacun imite l'imitation du joueur précédent, puis on compare la chaîne au son original.",
        meta: `${TELEPHONE_MIN_PLAYERS} à 8 joueurs`,
        playable: true,
    },
    mystery: {
        label: "Son mystère",
        description: "Un joueur imite un son secret, les autres devinent lequel c'était.",
        meta: "2 à 8 joueurs",
        playable: false,
    },
    public_vote: {
        label: "Vote du public",
        description: "Le public d'un stream vote pour la meilleure imitation.",
        meta: "Pour les streams",
        playable: false,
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

export const modeStartBlocker = (mode: GameModeId, playerCount: number): string | null =>
    mode === "telephone" && playerCount < TELEPHONE_MIN_PLAYERS
        ? TELEPHONE_TOO_FEW_PLAYERS_HINT
        : null;
