import type { RoomPreview } from "@/lib/api/rooms";
import type { PlayerColorId } from "@/lib/player-colors";

export const JOIN_STEPS = [
    { id: "code", label: "Salle" },
    { id: "profile", label: "Profil" },
    { id: "mic", label: "Micro" },
] as const;

export type JoinStep = (typeof JOIN_STEPS)[number]["id"];

export const NICKNAME_TAKEN_MESSAGE = "Ce pseudo est déjà pris dans la salle.";

export const takenColorsOf = (preview: RoomPreview | null): PlayerColorId[] =>
    preview?.players.map((player) => player.color) ?? [];

export const isNicknameTaken = (preview: RoomPreview | null, nickname: string): boolean => {
    const lowerNickname = nickname.toLowerCase();
    return preview?.players.some((p) => p.nickname.toLowerCase() === lowerNickname) ?? false;
};

export const previousJoinStep = (step: JoinStep, isInvitation: boolean): JoinStep | null => {
    if (step === "mic") return "profile";
    if (step === "profile" && !isInvitation) return "code";
    return null;
};
