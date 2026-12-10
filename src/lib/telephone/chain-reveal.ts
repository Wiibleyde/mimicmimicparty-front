import type { PhaseChain, PhaseRound } from "@/lib/ws/protocol";
import { sourceLabel } from "./chain-steps";

type ChainRevealAudio = { sourceLabel: string; autoplayUrls: string[] };

/** Le premier maillon révélé fait réentendre l'original avant sa prise ; les suivants, la prise seule. */
export function chainRevealAudio(
    round: Pick<PhaseRound, "soundUrl" | "takeUrl" | "revealOrder">,
    chain: PhaseChain,
    revealedPlayerId: string,
    nameOf: (playerId: string) => string,
): ChainRevealAudio {
    const link = chain.links.find((candidate) => candidate.playerId === revealedPlayerId);
    const opensReveal = round.revealOrder.indexOf(revealedPlayerId) === 0;
    const urls = opensReveal ? [round.soundUrl, round.takeUrl] : [round.takeUrl];
    return {
        sourceLabel: sourceLabel(link?.sourcePlayerId ?? null, nameOf),
        autoplayUrls: urls.filter((url): url is string => url !== null),
    };
}
