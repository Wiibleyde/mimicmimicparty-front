import type { PhaseChange, PhaseRound } from "@/lib/ws/protocol";

const NON_INTERMISSION_PHASES: PhaseChange["phase"][] = [
    "lobby",
    "loading",
    "listening",
    "imitating",
];

export const imitatingRoundId = (game: PhaseChange | null) =>
    game?.phase === "imitating" ? game.round?.id : undefined;

export type RoundView = {
    loadingRound: PhaseRound | null;
    listeningRound: PhaseRound | null;
    revealRound: PhaseRound | null;
    nextRevealedId: string | undefined;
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
    const nextRevealedId =
        revealRound?.revealOrder[
            revealRound.revealOrder.indexOf(revealRound.revealedPlayerId ?? "") + 1
        ];
    return {
        loadingRound,
        listeningRound,
        revealRound,
        nextRevealedId,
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
