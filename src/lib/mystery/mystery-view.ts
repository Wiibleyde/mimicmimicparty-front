import type { Phase, PhaseMystery } from "@/lib/ws/protocol";

const IMITATOR_ACTIVITY: Partial<Record<Phase, string>> = {
    loading: "charge le son mystère",
    listening: "écoute le son mystère",
    imitating: "imite le son mystère",
};

export const isImitator = (mystery: PhaseMystery, selfId: string | undefined) =>
    mystery.imitatorId === selfId;

/** `guessedIds` garde les devineurs partis après leur réponse : seuls les présents comptent. */
export function guessProgress(mystery: PhaseMystery, presentIds: string[]) {
    const guesserIds = presentIds.filter((id) => id !== mystery.imitatorId);
    return {
        answered: guesserIds.filter((id) => mystery.guessedIds.includes(id)).length,
        total: guesserIds.length,
    };
}

export const waitingHeadline = (
    mystery: PhaseMystery,
    phase: Phase,
    nameOf: (playerId: string) => string,
) => `${nameOf(mystery.imitatorId)} ${IMITATOR_ACTIVITY[phase] ?? "se prépare"}`;

export type MysteryAnswerRow = {
    playerId: string;
    name: string;
    detail: string;
    found: boolean | null;
    points: number;
};

const NO_ANSWER = "Pas de réponse";

/** Imitateur en tête, puis les devineurs du meilleur au moins bon. */
export function answerRows(
    mystery: PhaseMystery,
    nameOf: (playerId: string) => string,
): MysteryAnswerRow[] {
    const { imitatorId, choices, guesses, points } = mystery;
    const scored = points ?? {};
    const imitator: MysteryAnswerRow = {
        playerId: imitatorId,
        name: nameOf(imitatorId),
        detail: "A imité le son",
        found: null,
        points: scored[imitatorId] ?? 0,
    };
    const guessers = Object.keys(scored)
        .filter((id) => id !== imitatorId)
        .map((playerId): MysteryAnswerRow => {
            const choice = guesses?.[playerId];
            return {
                playerId,
                name: nameOf(playerId),
                detail: choice === undefined ? NO_ANSWER : (choices?.[choice] ?? NO_ANSWER),
                found: choice !== undefined && choice === mystery.answer,
                points: scored[playerId] ?? 0,
            };
        })
        .sort((a, b) => b.points - a.points);
    return [imitator, ...guessers];
}

export function mysteryAnswerTitle({ answer, choices }: PhaseMystery): string | null {
    const name = answer === null ? undefined : choices?.[answer];
    return name ? `C'était « ${name} » !` : null;
}
