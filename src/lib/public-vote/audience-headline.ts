import type { Phase } from "@/lib/ws/protocol";

const HEADLINES: Record<Phase, string> = {
    lobby: "La partie va bientôt commencer",
    wheel: "La roue choisit la règle de la manche",
    loading: "Chargement du son",
    listening: "Les joueurs écoutent le son",
    imitating: "Les joueurs enregistrent leur imitation",
    guessing: "Les joueurs devinent le son",
    reveal: "On écoute les imitations",
    voting: "Vote du public",
    results: "Résultats de la manche",
    funny_vote: "Les joueurs élisent le plus drôle",
    finished: "Classement final",
};

export const audienceHeadline = (phase: Phase): string => HEADLINES[phase];
