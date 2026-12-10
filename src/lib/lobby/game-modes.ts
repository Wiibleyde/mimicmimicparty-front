import type { GameModeId } from "@/lib/ws/protocol";
import { DEFAULT_ROUNDS } from "./rounds";

export type GameModeCard<Id extends string = string> = {
    id: Id;
    label: string;
    description: string;
    meta: string;
};

export const DEFAULT_GAME_MODE: GameModeId = "classic";

/** Aligné sur `rounds` des modes du back (`src/game/modes/`). */
export const MODE_DEFAULT_ROUNDS: Record<GameModeId, number> = {
    classic: DEFAULT_ROUNDS,
    telephone: 2,
};

const TELEPHONE_MIN_PLAYERS = 3;
const TELEPHONE_TOO_FEW_PLAYERS_HINT = `Impossible de lancer : il faut au moins ${TELEPHONE_MIN_PLAYERS} joueurs pour le Téléphone arabe.`;

const PLAYABLE_MODES: Record<GameModeId, GameModeCard<GameModeId>> = {
    classic: {
        id: "classic",
        label: "Classique",
        description: "Une roue avant chaque manche : des points, un multiplicateur ou un sabotage.",
        meta: "2 à 8 joueurs",
    },
    telephone: {
        id: "telephone",
        label: "Téléphone arabe",
        description:
            "Chacun imite l'imitation du joueur précédent, puis on compare la chaîne au son original.",
        meta: `${TELEPHONE_MIN_PLAYERS} à 8 joueurs`,
    },
};

export const UPCOMING_MODES: GameModeCard<"chaos" | "training">[] = [
    {
        id: "chaos",
        label: "Chaos",
        description: "Deux sabotages par roue, et ils se cumulent. Pour les groupes sans dignité.",
        meta: "2 à 8 joueurs",
    },
    {
        id: "training",
        label: "Entraînement",
        description: "Sans roue ni sabotage. Pour chauffer ta voix seul·e avant de jouer.",
        meta: "Libre · 1 joueur",
    },
];

export const AVAILABLE_MODES = Object.values(PLAYABLE_MODES);

export const gameModeCard = (mode: GameModeId) => PLAYABLE_MODES[mode];

export const modeStartBlocker = (mode: GameModeId, playerCount: number): string | null =>
    mode === "telephone" && playerCount < TELEPHONE_MIN_PLAYERS
        ? TELEPHONE_TOO_FEW_PLAYERS_HINT
        : null;
