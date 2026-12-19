import type { PhaseRound } from "@/lib/ws/protocol";

export function wheelSubtitle(round: PhaseRound, nameOf: (playerId: string) => string) {
    if (round.chain) {
        const order = round.chain.links.map((link) => nameOf(link.playerId)).join(" → ");
        return `Ordre de la chaîne : ${order}`;
    }
    if (round.mystery) return `C'est ${nameOf(round.mystery.imitatorId)} qui imite.`;
    return null;
}
