import type { PhaseChain, PhaseChange, PhaseRound, WheelRuleId } from "@/lib/ws/protocol";

const NON_INTERMISSION_PHASES: PhaseChange["phase"][] = [
    "lobby",
    "wheel",
    "loading",
    "listening",
    "imitating",
    "guessing",
];

const TURN_PHASES: PhaseChange["phase"][] = ["loading", "listening", "imitating"];

/** En Téléphone sans fil, la manche garde son id d'un tour à l'autre : le tour doit être celui du joueur. */
export function imitatingRoundId(game: PhaseChange | null, selfId: string): string | undefined {
    if (game?.phase !== "imitating" || !game.round) return undefined;
    const { id, chain, mystery } = game.round;
    if (chain && chain.activePlayerId !== selfId) return undefined;
    if (mystery && mystery.imitatorId !== selfId) return undefined;
    return id;
}

export function nextRevealedIdOf(round: PhaseRound | null): string | undefined {
    const revealedIndex = round?.revealOrder.indexOf(round.revealedPlayerId ?? "");
    return round?.revealOrder[(revealedIndex ?? -1) + 1];
}

/** `soundId` est la clé du cache de `soundLoader` ; `rule` à `null` : pas de sabotage. */
type RoundSound = Pick<PhaseRound, "id" | "soundId" | "soundUrl" | "startAt"> & {
    rule: WheelRuleId | null;
};

export type RoundView = {
    preloadRound: RoundSound | null;
    loadingRound: RoundSound | null;
    listeningRound: RoundSound | null;
    revealRound: PhaseRound | null;
    nextRevealedId: string | undefined;
    previousRevealedId: string | null;
    skippedFromRound: boolean;
    chainWaiting: boolean;
    mysteryWaiting: boolean;
    showReferencePitch: boolean;
    isIntermissionPhase: boolean;
    imitatingDeadline: number | null;
};

const takeCacheKey = (roundId: string, playerId: string) => `take:${roundId}:${playerId}`;

function chainSound(round: PhaseRound, chain: PhaseChain, selfId: string): RoundSound | null {
    if (chain.activePlayerId !== selfId) return null;
    const sourcePlayerId =
        chain.links.find((link) => link.playerId === selfId)?.sourcePlayerId ?? null;
    const source = {
        id: round.id,
        soundUrl: chain.sourceUrl,
        startAt: round.startAt,
    };
    return sourcePlayerId === null
        ? { ...source, soundId: round.soundId, rule: round.rule }
        : {
              ...source,
              soundId: takeCacheKey(round.id, sourcePlayerId),
              rule: null,
          };
}

function turnSound(round: PhaseRound | null, selfId: string): RoundSound | null {
    if (round?.chain) return chainSound(round, round.chain, selfId);
    if (round?.mystery && round.mystery.imitatorId !== selfId) return null;
    return round;
}

export function deriveRoundView(game: PhaseChange | null, selfId: string): RoundView {
    const phase = game?.phase;
    const round = game?.round ?? null;
    const chain = round?.chain ?? null;
    const mystery = round?.mystery ?? null;
    const sound = turnSound(round, selfId);
    const inTurn = phase !== undefined && TURN_PHASES.includes(phase);
    const skippedFromRound =
        chain === null &&
        (phase === "listening" || phase === "imitating") &&
        (round?.skippedIds.includes(selfId) ?? false);
    const loadingRound = phase === "loading" ? sound : null;
    const revealRound = phase === "reveal" ? round : null;
    const revealedIndex = revealRound?.revealOrder.indexOf(revealRound.revealedPlayerId ?? "");
    const nextRevealedId = nextRevealedIdOf(revealRound);
    const previousRevealedId =
        revealedIndex !== undefined && revealedIndex > 0
            ? (revealRound?.revealOrder[revealedIndex - 1] ?? null)
            : null;
    return {
        preloadRound: phase === "wheel" && chain === null ? sound : loadingRound,
        loadingRound,
        listeningRound: phase === "listening" && !skippedFromRound ? sound : null,
        revealRound,
        nextRevealedId,
        previousRevealedId,
        skippedFromRound,
        chainWaiting: inTurn && chain !== null && chain.activePlayerId !== selfId,
        mysteryWaiting: inTurn && mystery !== null && mystery.imitatorId !== selfId,
        showReferencePitch: chain === null || (sound !== null && sound.soundId === round?.soundId),
        isIntermissionPhase: game !== null && !NON_INTERMISSION_PHASES.includes(game.phase),
        imitatingDeadline: phase === "imitating" ? (game?.deadline ?? null) : null,
    };
}

/** Temps de réaction : sans lui, un son d'une seconde est déjà fini quand le joueur commence. */
const REACTION_SECONDS = 1;

export function imitatingMaxSeconds(
    roundSoundSeconds: number | null,
    deadlineSeconds: number,
): number {
    return roundSoundSeconds === null
        ? deadlineSeconds
        : Math.min(roundSoundSeconds + REACTION_SECONDS, deadlineSeconds);
}
