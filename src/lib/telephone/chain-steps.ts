import type { ChainLinkStatus, Phase, PhaseChain } from "@/lib/ws/protocol";

export type ChainStep = {
    playerId: string;
    name: string;
    status: ChainLinkStatus;
    isSelf: boolean;
    sourceLabel: string | null;
    originalScore: number | null;
    previousScore: number | null;
    takeUrl: string | null;
};

const ORIGINAL_SOUND_LABEL = "le son original";

const ACTIVITIES: Partial<Record<Phase, string>> = {
    loading: "charge le son",
    listening: "écoute",
    imitating: "imite",
};

export function sourceLabel(
    sourcePlayerId: string | null,
    nameOf: (playerId: string) => string,
): string {
    return sourcePlayerId === null ? ORIGINAL_SOUND_LABEL : `la prise de ${nameOf(sourcePlayerId)}`;
}

export function chainSteps(
    chain: PhaseChain,
    selfId: string | undefined,
    nameOf: (playerId: string) => string,
): ChainStep[] {
    return chain.links.map((link) => ({
        playerId: link.playerId,
        name: nameOf(link.playerId),
        status: link.status,
        isSelf: link.playerId === selfId,
        sourceLabel: link.status === "waiting" ? null : sourceLabel(link.sourcePlayerId, nameOf),
        originalScore: link.originalScore,
        previousScore: link.previousScore,
        takeUrl: link.takeUrl,
    }));
}

export function activeLinkHeadline(
    chain: PhaseChain,
    phase: Phase,
    nameOf: (playerId: string) => string,
): string {
    const active = chain.links.find((link) => link.playerId === chain.activePlayerId);
    if (!active) return "La chaîne se prépare…";
    const name = nameOf(active.playerId);
    if (phase === "listening")
        return `${name} écoute ${sourceLabel(active.sourcePlayerId, nameOf)}…`;
    return `${name} ${ACTIVITIES[phase] ?? "joue"}…`;
}

export function selfLinkHint(chain: PhaseChain, selfId: string | undefined): string | null {
    const selfIndex = chain.links.findIndex((link) => link.playerId === selfId);
    if (selfIndex === -1) return null;
    const self = chain.links[selfIndex];
    if (self.status === "done") return "Ta prise est envoyée. Place à la suite de la chaîne.";
    if (self.status === "missed") return "Ton tour est passé : tu ne joues pas cette chaîne.";
    const before = chain.links
        .slice(0, selfIndex)
        .filter((link) => link.status === "waiting" || link.status === "active").length;
    return before > 1 ? `Ton tour arrive dans ${before} maillons.` : "C'est bientôt ton tour.";
}
