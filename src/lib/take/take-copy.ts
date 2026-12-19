import type { TakeStatus } from "@/lib/take/take-status";

type TakeCopyInput = {
    status: TakeStatus;
    missed: boolean;
    starting: boolean;
    maxSeconds: number;
    secondsToStart: number | null;
    errorMessage?: string | null;
};

export function takeTitle(status: TakeStatus, missed: boolean): string {
    if (missed) return "Temps écoulé";
    return {
        idle: "À toi de jouer !",
        countdown: "Prépare-toi…",
        recording: "On t'écoute !",
        done: "Prise envoyée !",
    }[status];
}

export function takeHint({
    status,
    missed,
    starting,
    maxSeconds,
    secondsToStart,
    errorMessage,
}: TakeCopyInput): string {
    if (errorMessage) return errorMessage;
    if (starting) return "Autorise le micro dans ton navigateur.";
    if (missed) return "Tu n'as pas enregistré de prise pour cette manche.";
    if (status === "done") return "On attend les autres joueurs.";
    if (status === "recording") return `Ça s'arrête tout seul au bout de ${maxSeconds} s.`;
    if (status === "countdown") return "Imite le son dès la fin du décompte.";
    if (secondsToStart === 0) return "Trop tard pour commencer cette fois.";
    const start = "Appuie sur le micro pour imiter le son. Tu n'as qu'un seul essai.";
    return secondsToStart === null ? start : `${start} Il te reste ${secondsToStart} s.`;
}
