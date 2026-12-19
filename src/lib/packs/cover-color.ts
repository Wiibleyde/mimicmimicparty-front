import { PLAYER_COLORS } from "@/lib/player-colors";

/** Couleur stable par nom : un pack sans image se reconnaît d'un écran à l'autre. */
export function packCoverColor(name: string): string {
    const sum = [...name].reduce((total, char) => total + (char.codePointAt(0) ?? 0), 0);
    return PLAYER_COLORS[sum % PLAYER_COLORS.length].className;
}
