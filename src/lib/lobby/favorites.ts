import type { ErrorCode, FavoriteResults, PhaseChange } from "@/lib/ws/protocol";

export type FavoriteChoice = { roundId: string; playerId: string };

const REFUSAL_CODES: ErrorCode[] = ["INVALID_FAVORITE", "INVALID_PHASE", "ROUND_NOT_FOUND"];

const namesFormat = new Intl.ListFormat("fr", { type: "conjunction" });

export const isFavoriteRefusal = (code: ErrorCode) => REFUSAL_CODES.includes(code);

export function favoriteOfRound(choice: FavoriteChoice | null, roundId: string | undefined) {
    return choice !== null && choice.roundId === roundId ? choice.playerId : null;
}

function favoriteSummary(
    label: string,
    counts: Record<string, number>,
    nameOf: (playerId: string) => string,
): string {
    const votes = Math.max(0, ...Object.values(counts));
    if (votes === 0) return `${label} : aucun vote`;
    const names = Object.keys(counts)
        .filter((playerId) => counts[playerId] === votes)
        .map(nameOf);
    return `${label} : ${namesFormat.format(names)} (${votes} ${votes > 1 ? "votes" : "vote"})`;
}

export function roundFavoriteSummary(
    game: PhaseChange,
    results: FavoriteResults | null,
    nameOf: (playerId: string) => string,
): string | null {
    if (game.phase !== "results" || !results || results.roundId !== game.round?.id) return null;
    return favoriteSummary("Coup de cœur de la manche", results.votes, nameOf);
}

export const gameFavoriteSummary = (
    results: FavoriteResults | null,
    nameOf: (playerId: string) => string,
): string | null =>
    results ? favoriteSummary("Coup de cœur du public", results.totals, nameOf) : null;
