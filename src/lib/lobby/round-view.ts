import type { PhaseChange, PhaseRound } from "@/lib/ws/protocol";

const NON_INTERMISSION_PHASES: PhaseChange["phase"][] = [
    "lobby",
    "wheel",
    "loading",
    "listening",
    "imitating",
];

export const imitatingRoundId = (game: PhaseChange | null) =>
    game?.phase === "imitating" ? game.round?.id : undefined;

export function nextRevealedIdOf(round: PhaseRound | null): string | undefined {
    const revealedIndex = round?.revealOrder.indexOf(round.revealedPlayerId ?? "");
    return round?.revealOrder[(revealedIndex ?? -1) + 1];
}

export type RoundView = {
    preloadRound: PhaseRound | null;
    loadingRound: PhaseRound | null;
    listeningRound: PhaseRound | null;
    revealRound: PhaseRound | null;
    nextRevealedId: string | undefined;
    previousRevealedId: string | null;
    skippedFromRound: boolean;
    isIntermissionPhase: boolean;
    imitatingDeadline: number | null;
};

export function deriveRoundView(game: PhaseChange | null, selfId: string): RoundView {
    const loadingRound = game?.phase === "loading" ? game.round : null;
    const skippedFromRound =
        (game?.phase === "listening" || game?.phase === "imitating") &&
        (game.round?.skippedIds.includes(selfId) ?? false);
    const listeningRound = game?.phase === "listening" && !skippedFromRound ? game.round : null;
    const revealRound = game?.phase === "reveal" ? (game.round ?? null) : null;
    const revealedIndex = revealRound?.revealOrder.indexOf(revealRound.revealedPlayerId ?? "");
    const nextRevealedId = nextRevealedIdOf(revealRound);
    const previousRevealedId =
        revealedIndex !== undefined && revealedIndex > 0
            ? (revealRound?.revealOrder[revealedIndex - 1] ?? null)
            : null;
    return {
        preloadRound: game?.phase === "wheel" ? game.round : loadingRound,
        loadingRound,
        listeningRound,
        revealRound,
        nextRevealedId,
        previousRevealedId,
        skippedFromRound,
        isIntermissionPhase: game !== null && !NON_INTERMISSION_PHASES.includes(game.phase),
        imitatingDeadline: game?.phase === "imitating" ? (game.deadline ?? null) : null,
    };
}

export function imitatingMaxSeconds(
    roundSoundSeconds: number | null,
    deadlineSeconds: number,
): number {
    return roundSoundSeconds === null
        ? deadlineSeconds
        : Math.min(roundSoundSeconds, deadlineSeconds);
}
