import type { GameTitle, GameTitleId } from "@/lib/ws/protocol";

export const GAME_TITLE_LABELS: Record<GameTitleId, string> = {
    funniest: "Le plus drôle",
    most_accurate: "Le plus juste",
    steadiest: "Le plus régulier",
    latest: "Le plus en retard",
    earliest: "Le plus en avance",
};

const REVEAL_START_MS = 400;
const REVEAL_STEP_MS = 500;

export const titleRevealDelayMs = (revealIndex: number) =>
    REVEAL_START_MS + revealIndex * REVEAL_STEP_MS;

/** Un titre inconnu (back plus récent que le front) est ignoré. */
export const titleOf = (titles: GameTitle[], playerId: string): GameTitleId | undefined =>
    titles.find(({ id, playerIds }) => id in GAME_TITLE_LABELS && playerIds.includes(playerId))?.id;
